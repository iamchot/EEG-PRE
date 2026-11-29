from __future__ import annotations

import csv
from datetime import datetime
import hashlib
import json
from pathlib import Path
import pickle
from typing import Literal

import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, confusion_matrix, precision_recall_fscore_support
from sklearn.model_selection import StratifiedGroupKFold, StratifiedKFold
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import get_settings
from app.models.dataset_collection import (
    CollectionSession,
    CollectionSessionState,
    CollectionTrial,
    DatasetVersion,
    EmotionStimulus,
    ModelVersion,
    ReviewState,
    TrialState,
)
from app.services.dataset_labels import derive_labels

CLASS_ORDER = ["positive_high", "positive_low", "negative_high", "negative_low"]
FEATURE_NAMES = [
    "af7_alpha",
    "af7_beta",
    "af8_alpha",
    "af8_beta",
    "faa",
    "arousal_idx",
    "delta_faa",
    "delta_arousal",
]

AlgorithmType = Literal["random_forest", "svm"]
LabelSourceType = Literal["self_report", "stimulus_quadrant"]


class MLTrainingError(Exception):
    """Raised when dataset readiness or training fails."""


def _resolve_raw_csv(raw_root: Path, file_path: str | None) -> Path | None:
    if not file_path:
        return None
    candidate = Path(file_path)
    resolved = candidate.resolve() if candidate.is_absolute() else (raw_root / candidate).resolve()
    if not resolved.is_relative_to(raw_root) or not resolved.is_file():
        return None
    return resolved


def _read_csv_eeg(path: Path) -> tuple[np.ndarray, float]:
    rows: list[list[float]] = []
    timestamps: list[float] = []
    with path.open("r", encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        for row in reader:
            try:
                ts = float(row.get("timestamp") or 0.0)
                tp9 = float(row.get("tp9") or 0.0)
                af7 = float(row.get("af7") or 0.0)
                af8 = float(row.get("af8") or 0.0)
                tp10 = float(row.get("tp10") or 0.0)
            except ValueError:
                continue
            rows.append([tp9, af7, af8, tp10])
            if ts > 0:
                timestamps.append(ts)

    if len(rows) < 64 or len(timestamps) < 2:
        return np.empty((0, 4), dtype=float), 0.0

    deltas = [b - a for a, b in zip(timestamps, timestamps[1:]) if 0 < (b - a) < 5.0]
    duration = sum(deltas) if deltas else max(0.0, timestamps[-1] - timestamps[0])
    sample_rate = (len(rows) / duration) if duration > 0 else 0.0
    return np.array(rows, dtype=float), sample_rate


def _band_log_power(seg: np.ndarray, sample_rate: float) -> tuple[float, float]:
    centered = seg - float(np.median(seg))
    window = np.hanning(len(centered))
    spectrum = np.abs(np.fft.rfft(centered * window)) ** 2
    freqs = np.fft.rfftfreq(len(centered), d=1.0 / sample_rate)
    alpha = float(np.sum(spectrum[(freqs >= 8.0) & (freqs < 12.0)]))
    beta = float(np.sum(spectrum[(freqs >= 13.0) & (freqs <= 30.0)]))
    return float(np.log1p(max(0.0, alpha))), float(np.log1p(max(0.0, beta)))


def _baseline_reference(raw_root: Path, baseline_path: str | None) -> tuple[float, float]:
    resolved = _resolve_raw_csv(raw_root, baseline_path)
    if resolved is None:
        return 0.0, 0.0
    arr, sr = _read_csv_eeg(resolved)
    if sr < 25.0 or len(arr) < 128:
        return 0.0, 0.0
    epoch_len = max(64, int(round(sr * 2.0)))
    num_epochs = len(arr) // epoch_len
    faas: list[float] = []
    arousals: list[float] = []
    for idx in range(num_epochs):
        af7 = arr[idx * epoch_len : (idx + 1) * epoch_len, 1]
        af8 = arr[idx * epoch_len : (idx + 1) * epoch_len, 2]
        if float(np.max(np.abs(af7 - np.median(af7)))) > 150.0:
            continue
        if float(np.max(np.abs(af8 - np.median(af8)))) > 150.0:
            continue
        a7, b7 = _band_log_power(af7, sr)
        a8, b8 = _band_log_power(af8, sr)
        faas.append(a8 - a7)
        arousals.append((b7 + b8) - (a7 + a8))
    if not faas:
        return 0.0, 0.0
    return float(np.mean(faas)), float(np.mean(arousals))


def _resolve_trial_label(
    trial: CollectionTrial,
    target_quadrant: str,
    label_source: LabelSourceType,
) -> str | None:
    if label_source == "stimulus_quadrant":
        return target_quadrant if target_quadrant in CLASS_ORDER else None
    if trial.valence_rating is None or trial.arousal_rating is None or trial.confidence is None:
        return None
    derived = derive_labels(trial.valence_rating, trial.arousal_rating, trial.confidence)
    if not (derived.valid_valence_label and derived.valid_arousal_label):
        return None
    label = f"{derived.valence_label}_{derived.arousal_label}"
    return label if label in CLASS_ORDER else None


def _load_accepted_trials(db: Session):
    return db.execute(
        select(
            CollectionTrial,
            CollectionSession.eyes_open_baseline_path,
            EmotionStimulus.target_quadrant,
        )
        .join(CollectionSession, CollectionTrial.session_id == CollectionSession.id)
        .join(EmotionStimulus, CollectionTrial.stimulus_id == EmotionStimulus.id)
        .where(
            CollectionTrial.state == TrialState.completed,
            CollectionTrial.review_state == ReviewState.accepted,
            CollectionSession.state != CollectionSessionState.withdrawn,
        )
        .order_by(CollectionTrial.id)
    ).all()


def get_ml_training_summary(db: Session) -> dict:
    raw_root = Path(get_settings().collection_raw_dir).resolve()
    rows = _load_accepted_trials(db)

    accepted_256hz = 0
    legacy_low_hz = 0
    class_counts_self = {c: 0 for c in CLASS_ORDER}
    class_counts_stim = {c: 0 for c in CLASS_ORDER}

    for trial, _, stim_quadrant in rows:
        csv_path = _resolve_raw_csv(raw_root, trial.eeg_file_path)
        if csv_path is None:
            continue
        _, sr = _read_csv_eeg(csv_path)
        if sr < 25.0:
            legacy_low_hz += 1
            continue
        accepted_256hz += 1
        sr_label = _resolve_trial_label(trial, stim_quadrant.value, "self_report")
        if sr_label:
            class_counts_self[sr_label] += 1
        st_label = _resolve_trial_label(trial, stim_quadrant.value, "stimulus_quadrant")
        if st_label:
            class_counts_stim[st_label] += 1

    model_rows = list(db.scalars(select(ModelVersion).order_by(ModelVersion.id.desc())))
    models = []
    for m in model_rows:
        try:
            meta = json.loads(m.metadata_json)
        except Exception:
            meta = {}
        models.append(
            {
                "id": m.id,
                "version": m.version,
                "dataset_version": m.dataset_version,
                "created_at": m.created_at.isoformat() if m.created_at else None,
                **meta,
            }
        )

    return {
        "accepted_256hz_trials": accepted_256hz,
        "legacy_low_hz_trials": legacy_low_hz,
        "class_counts_self_report": class_counts_self,
        "class_counts_stimulus": class_counts_stim,
        "models": models,
    }


def train_emotion_model(
    db: Session,
    *,
    algorithm: AlgorithmType = "random_forest",
    label_source: LabelSourceType = "self_report",
) -> dict:
    raw_root = Path(get_settings().collection_raw_dir).resolve()
    rows = _load_accepted_trials(db)

    baseline_cache: dict[str, tuple[float, float]] = {}
    X_list: list[list[float]] = []
    y_list: list[str] = []
    groups: list[int] = []
    trial_ids_used: list[int] = []

    for trial, baseline_path, stim_quadrant in rows:
        label = _resolve_trial_label(trial, stim_quadrant.value, label_source)
        if label is None:
            continue
        csv_path = _resolve_raw_csv(raw_root, trial.eeg_file_path)
        if csv_path is None:
            continue
        arr, sr = _read_csv_eeg(csv_path)
        if sr < 25.0 or len(arr) < 128:
            continue

        b_key = baseline_path or ""
        if b_key not in baseline_cache:
            baseline_cache[b_key] = _baseline_reference(raw_root, baseline_path)
        base_faa, base_arousal = baseline_cache[b_key]

        epoch_len = max(64, int(round(sr * 2.0)))
        num_epochs = len(arr) // epoch_len
        added_from_trial = 0
        for idx in range(num_epochs):
            af7 = arr[idx * epoch_len : (idx + 1) * epoch_len, 1]
            af8 = arr[idx * epoch_len : (idx + 1) * epoch_len, 2]
            if float(np.max(np.abs(af7 - np.median(af7)))) > 150.0:
                continue
            if float(np.max(np.abs(af8 - np.median(af8)))) > 150.0:
                continue
            a7, b7 = _band_log_power(af7, sr)
            a8, b8 = _band_log_power(af8, sr)
            faa = a8 - a7
            arousal_idx = (b7 + b8) - (a7 + a8)
            X_list.append(
                [a7, b7, a8, b8, faa, arousal_idx, faa - base_faa, arousal_idx - base_arousal]
            )
            y_list.append(label)
            groups.append(trial.id)
            added_from_trial += 1

        if added_from_trial > 0:
            trial_ids_used.append(trial.id)

    unique_classes = [c for c in CLASS_ORDER if c in set(y_list)]
    if len(unique_classes) < 2 or len(X_list) < 12:
        raise MLTrainingError(
            "ต้องมีข้อมูล 256 Hz ที่ผ่านการอนุมัติอย่างน้อย 2 อารมณ์ (และ >= 12 epochs) ก่อนเริ่มเทรน"
        )

    X = np.array(X_list, dtype=float)
    y = np.array(y_list)
    g = np.array(groups)

    if algorithm == "svm":
        clf = Pipeline(
            [
                ("scaler", StandardScaler()),
                ("clf", SVC(kernel="rbf", C=1.0, probability=True, class_weight="balanced", random_state=42)),
            ]
        )
    else:
        clf = Pipeline(
            [
                ("scaler", StandardScaler()),
                (
                    "clf",
                    RandomForestClassifier(
                        n_estimators=120,
                        max_depth=8,
                        class_weight="balanced",
                        random_state=42,
                    ),
                ),
            ]
        )

    # Group-aware stratified CV prevents epochs from the same trial leaking across folds
    trials_per_class = {c: len({groups[i] for i, lbl in enumerate(y_list) if lbl == c}) for c in unique_classes}
    min_trials = min(trials_per_class.values())
    if min_trials >= 2:
        n_splits = min(5, min_trials)
        cv = StratifiedGroupKFold(n_splits=n_splits)
        splits = list(cv.split(X, y, g))
    else:
        min_samples = min(int(np.sum(y == c)) for c in unique_classes)
        n_splits = min(5, max(2, min_samples))
        cv = StratifiedKFold(n_splits=n_splits, shuffle=True, random_state=42)
        splits = list(cv.split(X, y))

    y_pred_all = np.empty_like(y)
    for train_idx, test_idx in splits:
        clf.fit(X[train_idx], y[train_idx])
        y_pred_all[test_idx] = clf.predict(X[test_idx])

    acc = float(accuracy_score(y, y_pred_all))
    prec, rec, f1, _ = precision_recall_fscore_support(y, y_pred_all, average="weighted", zero_division=0)
    cm = confusion_matrix(y, y_pred_all, labels=CLASS_ORDER).tolist()

    # Refit on full dataset for saved artifact
    clf.fit(X, y)
    importances: dict[str, float] = {}
    est = clf.named_steps["clf"]
    if hasattr(est, "feature_importances_"):
        for name, val in zip(FEATURE_NAMES, est.feature_importances_):
            importances[name] = round(float(val) * 100.0, 1)

    stamp = datetime.now().strftime("%Y%m%d%H%M%S")
    dataset_ver = f"ds-{stamp}"
    model_ver = f"{'rf' if algorithm == 'random_forest' else 'svm'}-{stamp}"

    manifest_payload = {
        "trial_ids": trial_ids_used,
        "label_source": label_source,
        "epoch_count": len(X_list),
    }
    manifest_json = json.dumps(manifest_payload, sort_keys=True)
    manifest_checksum = hashlib.sha256(manifest_json.encode("utf-8")).hexdigest()

    models_dir = Path("./ml_models")
    models_dir.mkdir(parents=True, exist_ok=True)
    artifact_file = (models_dir / f"{model_ver}.pkl").resolve()
    artifact_bytes = pickle.dumps(clf)
    artifact_file.write_bytes(artifact_bytes)
    artifact_checksum = hashlib.sha256(artifact_bytes).hexdigest()

    metadata = {
        "algorithm": algorithm,
        "label_source": label_source,
        "trial_count": len(trial_ids_used),
        "epoch_count": len(X_list),
        "classes": unique_classes,
        "cv_folds": len(splits),
        "accuracy": round(acc * 100.0, 1),
        "precision": round(float(prec) * 100.0, 1),
        "recall": round(float(rec) * 100.0, 1),
        "f1_score": round(float(f1) * 100.0, 1),
        "confusion_matrix": cm,
        "class_order": CLASS_ORDER,
        "feature_importances": importances,
    }

    existing_ds = db.scalar(
        select(DatasetVersion).where(DatasetVersion.manifest_checksum == manifest_checksum)
    )
    if existing_ds is not None:
        dataset_ver = existing_ds.version
    else:
        db.add(
            DatasetVersion(
                version=dataset_ver,
                manifest_json=manifest_json,
                manifest_checksum=manifest_checksum,
            )
        )
        db.flush()

    model_row = ModelVersion(
        version=model_ver,
        dataset_version=dataset_ver,
        artifact_path=str(artifact_file),
        artifact_checksum=artifact_checksum,
        metadata_json=json.dumps(metadata),
    )
    db.add(model_row)
    db.commit()
    db.refresh(model_row)

    return {
        "id": model_row.id,
        "version": model_row.version,
        "dataset_version": model_row.dataset_version,
        "created_at": model_row.created_at.isoformat() if model_row.created_at else None,
        **metadata,
    }
