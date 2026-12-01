import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  HostListener,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import {
  CollectionOverview,
  CollectionSession,
  DatasetCollectionService,
  DatasetParticipant,
  EmotionQuadrant,
  EmotionStimulus,
  MLModelReport,
  MLTrainingSummary,
  StimulusApprovalState,
} from '../../core/services/dataset-collection.service';
import { SensorStatus } from '../../core/services/eeg-ws.service';

type CollectionTab = 'overview' | 'participants' | 'stimuli' | 'sessions' | 'ml';

import {
  LanguageService,
  toThaiError,
} from '../../core/services/language.service';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { ThaiDatePipe } from '../../core/pipes/thai-date.pipe';
import {
  AppSelectComponent,
  AppSelectOption,
} from '../../shared/components/app-select/app-select.component';

@Component({
  selector: 'app-dataset-collection',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    TranslatePipe,
    ThaiDatePipe,
    AppSelectComponent,
  ],
  templateUrl: './dataset-collection.component.html',
  styleUrl: './dataset-collection.component.css',
})
export class DatasetCollectionComponent implements OnInit {
  constructor(
    private readonly api: DatasetCollectionService,
    readonly lang: LanguageService,
  ) {}

  readonly tabs = computed(() => {
    this.lang.currentLang();
    return [
      {
        key: 'overview' as CollectionTab,
        label: this.lang.t('dataset.tab_overview'),
      },
      {
        key: 'participants' as CollectionTab,
        label: this.lang.t('dataset.tab_participants'),
      },
      {
        key: 'stimuli' as CollectionTab,
        label: this.lang.t('dataset.tab_stimuli'),
      },
      {
        key: 'sessions' as CollectionTab,
        label: this.lang.t('dataset.tab_sessions'),
      },
      {
        key: 'ml' as CollectionTab,
        label: this.lang.currentLang() === 'th' ? 'โมเดล ML' : 'ML Model',
      },
    ];
  });

  readonly mlSummary = signal<MLTrainingSummary | null>(null);
  readonly mlLoading = signal(false);
  readonly mlTraining = signal(false);
  readonly mlError = signal<string | null>(null);
  readonly selectedModel = signal<MLModelReport | null>(null);
  readonly mlAlgorithm = signal<'random_forest' | 'svm'>('random_forest');
  readonly mlLabelSource = signal<'self_report' | 'stimulus_quadrant'>('self_report');

  readonly mlAlgorithmOptions = computed<
    AppSelectOption<'random_forest' | 'svm'>[]
  >(() => [
    {
      value: 'random_forest',
      label:
        this.lang.currentLang() === 'th'
          ? 'Random Forest (แนะนำสำหรับข้อมูล EEG)'
          : 'Random Forest (Recommended for EEG)',
    },
    {
      value: 'svm',
      label: 'Support Vector Machine (SVM · RBF)',
    },
  ]);

  readonly mlLabelSourceOptions = computed<
    AppSelectOption<'self_report' | 'stimulus_quadrant'>[]
  >(() => [
    {
      value: 'self_report',
      label:
        this.lang.currentLang() === 'th'
          ? 'Self-Report (อ้างอิงจากคะแนนที่ผู้เข้าร่วมประเมิน)'
          : 'Self-Report (Participant Valence/Arousal)',
    },
    {
      value: 'stimulus_quadrant',
      label:
        this.lang.currentLang() === 'th'
          ? 'Stimulus Quadrant (อ้างอิงจากกลุ่มอารมณ์ของสื่อกระตุ้น)'
          : 'Stimulus Quadrant (Assigned Stimulus Emotion)',
    },
  ]);

  readonly mlClassCounts = computed(() => {
    const summary = this.mlSummary();
    if (!summary) {
      return [];
    }
    const counts =
      this.mlLabelSource() === 'self_report'
        ? summary.class_counts_self_report
        : summary.class_counts_stimulus;
    const order: EmotionQuadrant[] = [
      'positive_high',
      'positive_low',
      'negative_high',
      'negative_low',
    ];
    return order.map((key) => ({
      key,
      label: this.mlClassLabel(key),
      count: counts[key] ?? 0,
    }));
  });

  readonly mlReadyClassCount = computed(
    () => this.mlClassCounts().filter((c) => c.count > 0).length,
  );

  readonly mlFeatureEntries = computed(() => {
    const model = this.selectedModel();
    if (!model?.feature_importances) {
      return [];
    }
    return Object.entries(model.feature_importances)
      .map(([key, value]) => ({
        key,
        label: this.mlFeatureLabel(key),
        value,
        percent: Math.round(value * 10) / 10,
      }))
      .sort((a, b) => b.value - a.value);
  });
  readonly quadrants: EmotionQuadrant[] = [
    'positive_low',
    'positive_high',
    'negative_low',
    'negative_high',
  ];
  readonly activeTab = signal<CollectionTab>('overview');
  readonly overview = signal<CollectionOverview | null>(null);
  readonly overviewLoading = signal(true);
  readonly participants = signal<DatasetParticipant[]>([]);
  readonly stimuli = signal<EmotionStimulus[]>([]);
  readonly sessions = signal<CollectionSession[]>([]);
  readonly sessionSearch = signal('');
  readonly sessionQaFilter = signal<
    'all' | 'pending' | 'approved' | 'rejected'
  >('all');
  readonly sessionStateFilter = signal<
    'all' | 'completed' | 'active' | 'withdrawn'
  >('all');
  readonly sessionsPageSize = 5;
  readonly sessionsPage = signal(1);
  readonly stimuliPageSize = 5;
  readonly stimuliPage = signal(1);

  readonly qaFilterOptions = computed<AppSelectOption<string>[]>(() => {
    const isTh = this.lang.currentLang() === 'th';
    return [
      { value: 'all', label: isTh ? 'ทั้งหมด' : 'All' },
      { value: 'pending', label: isTh ? 'รอตรวจสอบ' : 'Pending QA' },
      {
        value: 'approved',
        label: isTh ? 'อนุมัติแล้ว' : 'Approved',
      },
      { value: 'rejected', label: isTh ? 'ปฏิเสธทั้งหมด' : 'Rejected' },
    ];
  });

  readonly stateFilterOptions = computed<AppSelectOption<string>[]>(() => {
    const isTh = this.lang.currentLang() === 'th';
    return [
      { value: 'all', label: isTh ? 'ทั้งหมด' : 'All' },
      { value: 'completed', label: isTh ? 'สำเร็จ' : 'Completed' },
      {
        value: 'active',
        label: isTh ? 'กำลังเก็บ / พร้อมเริ่ม' : 'Active / Ready',
      },
      { value: 'withdrawn', label: isTh ? 'ถอนตัว' : 'Withdrawn' },
    ];
  });

  readonly filteredSessions = computed(() => {
    const q = this.sessionSearch().trim().toLowerCase();
    const qa = this.sessionQaFilter();
    const st = this.sessionStateFilter();

    return this.sessions().filter((sess) => {
      if (q) {
        const pCode = this.getParticipantCode(
          sess.participant_id,
        ).toLowerCase();
        const sessLabel = `session #${sess.id}`.toLowerCase();
        const device = (sess.device_name ?? sess.device_id ?? '').toLowerCase();
        if (
          !pCode.includes(q) &&
          !sessLabel.includes(q) &&
          !String(sess.id).includes(q) &&
          !device.includes(q)
        ) {
          return false;
        }
      }

      if (st === 'completed' && sess.state !== 'completed') return false;
      if (st === 'withdrawn' && sess.state !== 'withdrawn') return false;
      if (
        st === 'active' &&
        (sess.state === 'completed' ||
          sess.state === 'withdrawn' ||
          sess.state === 'failed')
      ) {
        return false;
      }

      if (qa !== 'all') {
        const qaStatus = this.sessionReviewStatus(sess).tone;
        if (
          qa === 'pending' &&
          qaStatus !== 'pending' &&
          qaStatus !== 'partial'
        )
          return false;
        if (qa === 'approved' && qaStatus !== 'done') return false;
        if (qa === 'rejected' && qaStatus !== 'rejected') return false;
      }

      return true;
    });
  });

  readonly totalSessionsPages = computed(() =>
    Math.max(
      1,
      Math.ceil(this.filteredSessions().length / this.sessionsPageSize),
    ),
  );
  readonly paginatedSessions = computed(() => {
    const start = (this.sessionsPage() - 1) * this.sessionsPageSize;
    return this.filteredSessions().slice(start, start + this.sessionsPageSize);
  });
  readonly totalStimuliPages = computed(() =>
    Math.max(1, Math.ceil(this.stimuli().length / this.stimuliPageSize)),
  );
  readonly currentStimuliPage = computed(() =>
    Math.min(Math.max(1, this.stimuliPage()), this.totalStimuliPages()),
  );
  readonly paginatedStimuli = computed(() => {
    const start = (this.currentStimuliPage() - 1) * this.stimuliPageSize;
    return this.stimuli().slice(start, start + this.stimuliPageSize);
  });
  readonly visibleStimuliPages = computed<Array<number | 'ellipsis'>>(() => {
    const total = this.totalStimuliPages();
    const current = this.currentStimuliPage();
    if (total <= 5) {
      return Array.from({ length: total }, (_, idx) => idx + 1);
    }
    const pages: Array<number | 'ellipsis'> = [1];
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);
    if (start > 2) {
      pages.push('ellipsis');
    }
    for (let page = start; page <= end; page += 1) {
      pages.push(page);
    }
    if (end < total - 1) {
      pages.push('ellipsis');
    }
    pages.push(total);
    return pages;
  });
  readonly participantsLoading = signal(true);
  readonly stimuliLoading = signal(true);
  readonly sessionsLoading = signal(true);
  readonly error = signal('');
  readonly participantSubmitting = signal(false);
  readonly stimulusSubmitting = signal(false);
  readonly sessionSubmitting = signal(false);
  readonly participantWithdrawing = signal(false);
  readonly participantToWithdraw = signal<DatasetParticipant | null>(null);
  readonly availableMediaFiles = signal<string[]>([]);
  readonly inspectingMedia = signal(false);
  readonly uploadingMedia = signal(false);
  readonly pendingUploadFile = signal<File | null>(null);
  readonly inspectError = signal('');
  readonly inspectSuccess = signal('');
  readonly updatingStimulusId = signal<number | null>(null);
  readonly participantDropdownOpen = signal(false);
  private readonly hostEl = inject(ElementRef<HTMLElement>);

  readonly participantOptions = computed<AppSelectOption<number | null>[]>(
    () => {
      const isTh = this.lang.currentLang() === 'th';
      return [
        {
          value: null,
          label: isTh
            ? '-- เลือกผู้เข้าร่วมทดลอง --'
            : '-- Select Participant --',
        },
        ...this.activeParticipants().map((item) => ({
          value: item.id,
          label: item.participant_code,
        })),
      ];
    },
  );

  readonly libraryFileOptions = computed<AppSelectOption<string>[]>(() => {
    const isTh = this.lang.currentLang() === 'th';
    return [
      {
        value: '',
        label: isTh
          ? '-- คลิกเลือกไฟล์วิดีโอจากคลัง --'
          : '-- Select video from library --',
      },
      ...this.availableMediaFiles().map((file) => ({
        value: file,
        label: file,
      })),
    ];
  });

  readonly quadrantOptions = computed<AppSelectOption<EmotionQuadrant>[]>(
    () => {
      const isTh = this.lang.currentLang() === 'th';
      return [
        {
          value: 'positive_low',
          label: isTh ? '🟢 ผ่อนคลาย / สงบ' : '🟢 Relax / Calm',
        },
        {
          value: 'positive_high',
          label: isTh ? '🟣 ตื่นเต้น / สนุกสนาน' : '🟣 Excited / Joy',
        },
        {
          value: 'negative_low',
          label: isTh ? '🔵 เศร้า / หดหู่' : '🔵 Sad / Depressed',
        },
        {
          value: 'negative_high',
          label: isTh ? '🔴 เครียด / ตกใจกลัว' : '🔴 Stress / Fear',
        },
      ];
    },
  );

  readonly approvalOptions = computed<AppSelectOption<StimulusApprovalState>[]>(
    () => {
      const isTh = this.lang.currentLang() === 'th';
      return [
        {
          value: 'draft',
          label: isTh ? '🟡 แบบร่าง (ยังไม่นำไปสุ่ม)' : '🟡 Draft',
        },
        {
          value: 'approved',
          label: isTh ? '🟢 อนุมัติแล้ว (พร้อมใช้งาน)' : '🟢 Approved',
        },
        {
          value: 'retired',
          label: isTh ? '⚪ ปลดระวาง (ระงับการใช้งาน)' : '⚪ Retired',
        },
      ];
    },
  );

  consentConfirmed = false;
  stimulus = {
    title: '',
    file_path: '',
    checksum: '',
    duration_seconds: 45,
    target_quadrant: 'positive_low' as EmotionQuadrant,
    approval_state: 'draft' as StimulusApprovalState,
    stimulus_set_version: 'v1',
  };
  sessionParticipantId: number | null = null;
  deviceId = '';
  deviceName = '';

  ngOnInit(): void {
    this.loadOverview();
    this.loadParticipants();
    this.loadStimuli();
    this.loadSessions();
    this.loadAvailableMedia();
    this.loadMlSummary();
  }
  switchTab(tab: CollectionTab): void {
    this.activeTab.set(tab);
    if (tab === 'ml' && !this.mlSummary()) {
      this.loadMlSummary();
    }
  }

  loadMlSummary(): void {
    this.mlLoading.set(true);
    this.mlError.set(null);
    this.api.getMlSummary().subscribe({
      next: (summary) => {
        this.mlSummary.set(summary);
        this.mlLoading.set(false);
        if (!this.selectedModel() && summary.models.length > 0) {
          this.selectedModel.set(summary.models[0]);
        }
      },
      error: (err) => {
        this.mlLoading.set(false);
        this.mlError.set(
          err?.error?.detail ??
            (this.lang.currentLang() === 'th'
              ? 'ไม่สามารถโหลดข้อมูลการเทรนโมเดล ML ได้'
              : 'Unable to load ML training summary'),
        );
      },
    });
  }

  trainMlModel(): void {
    if (this.mlTraining()) {
      return;
    }
    this.mlTraining.set(true);
    this.mlError.set(null);
    this.api
      .trainMlModel(this.mlAlgorithm(), this.mlLabelSource())
      .subscribe({
        next: (report) => {
          this.mlTraining.set(false);
          this.selectedModel.set(report);
          this.mlSummary.update((prev) =>
            prev
              ? {
                  ...prev,
                  models: [report, ...prev.models.filter((m) => m.id !== report.id)],
                }
              : prev,
          );
          this.loadMlSummary();
        },
        error: (err) => {
          this.mlTraining.set(false);
          this.mlError.set(
            err?.error?.detail ??
              (this.lang.currentLang() === 'th'
                ? 'การเทรนโมเดลไม่สำเร็จ กรุณาตรวจสอบจำนวนข้อมูลและคลาสอารมณ์'
                : 'Model training failed. Please check dataset readiness.'),
          );
        },
      });
  }

  selectModel(model: MLModelReport): void {
    this.selectedModel.set(model);
  }

  cmCellIntensity(row: number[], val: number): number {
    const rowSum = row.reduce((acc, item) => acc + item, 0);
    if (rowSum <= 0) {
      return 0;
    }
    return Math.round((val / rowSum) * 100) / 100;
  }

  mlClassLabel(key: string): string {
    const isTh = this.lang.currentLang() === 'th';
    switch (key) {
      case 'positive_high':
        return isTh ? 'ตื่นเต้น / สนุกสนาน' : 'Excited / Joy';
      case 'positive_low':
        return isTh ? 'ผ่อนคลาย / สงบ' : 'Relax / Calm';
      case 'negative_high':
        return isTh ? 'เครียด / ตกใจกลัว' : 'Stress / Fear';
      case 'negative_low':
        return isTh ? 'เศร้า / หดหู่' : 'Sad / Depressed';
      default:
        return key;
    }
  }

  mlFeatureLabel(key: string): string {
    const isTh = this.lang.currentLang() === 'th';
    const labels: Record<string, string> = isTh
      ? {
          af7_alpha: 'AF7 Alpha (8-12 Hz)',
          af7_beta: 'AF7 Beta (13-30 Hz)',
          af8_alpha: 'AF8 Alpha (8-12 Hz)',
          af8_beta: 'AF8 Beta (13-30 Hz)',
          faa: 'FAA (สมมาตรหน้าผาก AF8/AF7)',
          arousal_idx: 'Arousal Index (Beta/Alpha)',
          delta_faa: 'Delta FAA (เทียบ Baseline)',
          delta_arousal: 'Delta Arousal (เทียบ Baseline)',
        }
      : {
          af7_alpha: 'AF7 Alpha (8-12 Hz)',
          af7_beta: 'AF7 Beta (13-30 Hz)',
          af8_alpha: 'AF8 Alpha (8-12 Hz)',
          af8_beta: 'AF8 Beta (13-30 Hz)',
          faa: 'Frontal Alpha Asymmetry (FAA)',
          arousal_idx: 'Arousal Index (Beta/Alpha)',
          delta_faa: 'Delta FAA (vs Baseline)',
          delta_arousal: 'Delta Arousal (vs Baseline)',
        };
    return labels[key] ?? key;
  }
  onSessionSearchChange(value: string): void {
    this.sessionSearch.set(value);
    this.sessionsPage.set(1);
  }
  onQaFilterChange(value: 'all' | 'pending' | 'approved' | 'rejected'): void {
    this.sessionQaFilter.set(value);
    this.sessionsPage.set(1);
  }
  onStateFilterChange(
    value: 'all' | 'completed' | 'active' | 'withdrawn',
  ): void {
    this.sessionStateFilter.set(value);
    this.sessionsPage.set(1);
  }
  prevSessionsPage(): void {
    this.sessionsPage.update((p) => Math.max(1, p - 1));
  }
  nextSessionsPage(): void {
    this.sessionsPage.update((p) => Math.min(this.totalSessionsPages(), p + 1));
  }
  prevStimuliPage(): void {
    this.stimuliPage.set(Math.max(1, this.currentStimuliPage() - 1));
  }
  nextStimuliPage(): void {
    this.stimuliPage.set(
      Math.min(this.totalStimuliPages(), this.currentStimuliPage() + 1),
    );
  }
  goToStimuliPage(page: number): void {
    const clamped = Math.min(Math.max(1, page), this.totalStimuliPages());
    this.stimuliPage.set(clamped);
  }

  sessionReviewStatus(sess: CollectionSession): {
    tone: 'done' | 'rejected' | 'partial' | 'pending' | 'na';
    label: string;
  } {
    const isTh = this.lang.currentLang() === 'th';
    if (
      sess.state === 'withdrawn' ||
      sess.state === 'failed' ||
      sess.completed_trials === 0
    ) {
      return { tone: 'na', label: '-' };
    }
    const accepted = sess.accepted_reviews ?? 0;
    const rejected = sess.rejected_reviews ?? 0;
    const pending =
      sess.pending_reviews ??
      Math.max(0, sess.completed_trials - accepted - rejected);
    const reviewed = accepted + rejected;
    if (reviewed === 0) {
      return {
        tone: 'pending',
        label: isTh ? '⏳ รอตรวจสอบ' : '⏳ Pending QA',
      };
    }
    if (pending === 0) {
      if (rejected === sess.completed_trials) {
        return {
          tone: 'rejected',
          label: isTh
            ? `✕ ปฏิเสธทั้งหมด (${rejected})`
            : `✕ All Rejected (${rejected})`,
        };
      }
      if (accepted === sess.completed_trials) {
        return {
          tone: 'done',
          label: isTh
            ? `✓ อนุมัติครบ (${accepted})`
            : `✓ All Approved (${accepted})`,
        };
      }
      return {
        tone: 'done',
        label: isTh
          ? `✓ ตรวจครบ (✓${accepted} / ✕${rejected})`
          : `✓ Reviewed (${accepted}/${rejected})`,
      };
    }
    return {
      tone: 'partial',
      label: isTh
        ? `กำลังตรวจ (${reviewed}/${sess.completed_trials})`
        : `In QA (${reviewed}/${sess.completed_trials})`,
    };
  }
  onTabKeydown(event: KeyboardEvent, current: CollectionTab): void {
    const tabsList = this.tabs();
    const index = tabsList.findIndex((tab) => tab.key === current);
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % tabsList.length;
    else if (event.key === 'ArrowLeft')
      next = (index - 1 + tabsList.length) % tabsList.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabsList.length - 1;
    else return;
    event.preventDefault();
    const key = tabsList[next].key;
    this.switchTab(key);
    document.getElementById(`collection-tab-${key}`)?.focus();
  }
  hasCompletedSession(participantId: number): boolean {
    return this.sessions().some(
      (sess) =>
        sess.participant_id === participantId && sess.state === 'completed',
    );
  }

  activeParticipants(): DatasetParticipant[] {
    return this.participants().filter(
      (item) => item.state === 'active' && !this.hasCompletedSession(item.id),
    );
  }

  hasActiveParticipant(): boolean {
    return (
      this.sessionParticipantId !== null &&
      this.activeParticipants().some(
        (item) => item.id === this.sessionParticipantId,
      )
    );
  }

  toggleParticipantDropdown(event: Event): void {
    event.stopPropagation();
    this.participantDropdownOpen.update((open) => !open);
  }

  selectSessionParticipant(participantId: number | null): void {
    this.sessionParticipantId = participantId;
    this.participantDropdownOpen.set(false);
  }

  selectedParticipantLabel(): string {
    const selected = this.activeParticipants().find(
      (item) => item.id === this.sessionParticipantId,
    );
    if (selected) return selected.participant_code;
    return this.lang.currentLang() === 'th'
      ? '-- เลือกผู้เข้าร่วมทดลอง --'
      : '-- Select Participant --';
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement | null;
    if (
      !target ||
      !this.hostEl.nativeElement
        .querySelector('.custom-select-wrapper')
        ?.contains(target)
    ) {
      this.participantDropdownOpen.set(false);
    }
  }
  isStimulusDurationValid(): boolean {
    return (
      this.stimulus.duration_seconds >= 40 &&
      this.stimulus.duration_seconds <= 60
    );
  }
  isStimulusReady(): boolean {
    return !!(
      this.stimulus.title.trim() &&
      this.stimulus.file_path.trim() &&
      this.stimulus.checksum.length === 64 &&
      this.stimulus.stimulus_set_version.trim() &&
      this.isStimulusDurationValid()
    );
  }
  sessionActionLabel(item: CollectionSession): string | null {
    if (item.state === 'completed') return 'ดูสรุปผล';
    const participant = this.participants().find(
      (p) => p.id === item.participant_id,
    );
    if (participant?.state === 'withdrawn') return null;
    return [
      'preparation',
      'baseline',
      'ready',
      'in_progress',
      'interrupted',
    ].includes(item.state)
      ? 'เริ่ม / ดำเนินการต่อ'
      : null;
  }

  readonly sampleTp9: SensorStatus = {
    state: 'good',
    quality_score: 96,
    timestamp: Date.now(),
    sequence: 1,
  };
  readonly sampleAf7: SensorStatus = {
    state: 'good',
    quality_score: 98,
    timestamp: Date.now(),
    sequence: 1,
  };
  readonly sampleAf8: SensorStatus = {
    state: 'good',
    quality_score: 95,
    timestamp: Date.now(),
    sequence: 1,
  };
  readonly sampleTp10: SensorStatus = {
    state: 'good',
    quality_score: 94,
    timestamp: Date.now(),
    sequence: 1,
  };

  formatBytes(bytes?: number | null): string {
    if (!bytes || bytes <= 0) return '0 B';
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  calcSvgX(val?: number | null): number {
    const v = val ?? 5;
    return 60 + ((v - 1) / 8) * 380;
  }

  calcSvgY(arousal?: number | null): number {
    const a = arousal ?? 5;
    return 320 - ((a - 1) / 8) * 260;
  }

  quadrantTitle(key: string): string {
    const isTh = this.lang.currentLang() === 'th';
    switch (key) {
      case 'positive_high':
        return isTh ? 'ตื่นเต้น / สนุกสนาน' : 'Excited / Joy';
      case 'positive_low':
        return isTh ? 'ผ่อนคลาย / สงบ' : 'Relax / Calm';
      case 'negative_high':
        return isTh ? 'เครียด / ตกใจกลัว' : 'Stress / Fear';
      case 'negative_low':
        return isTh ? 'เศร้า / หดหู่' : 'Sad / Depressed';
      default:
        return key;
    }
  }

  quadrantBadgeClass(key: string): string {
    switch (key) {
      case 'positive_high':
        return 'badge-hvha';
      case 'positive_low':
        return 'badge-hvla';
      case 'negative_high':
        return 'badge-lvha';
      case 'negative_low':
        return 'badge-lvla';
      default:
        return '';
    }
  }

  getParticipantCode(participantId: number): string {
    const p = this.participants().find((item) => item.id === participantId);
    return p ? p.participant_code : `ID #${participantId}`;
  }

  registerParticipant(): void {
    if (!this.consentConfirmed || this.participantSubmitting()) return;
    this.participantSubmitting.set(true);
    this.error.set('');
    this.api
      .createParticipant({ consent_confirmed_at: new Date().toISOString() })
      .subscribe({
        next: (item) => {
          this.participants.update((items) => [item, ...items]);
          this.consentConfirmed = false;
          this.participantSubmitting.set(false);
        },
        error: (err) => this.fail(err, this.participantSubmitting),
      });
  }

  registerStimulus(): void {
    if (!this.isStimulusReady() || this.stimulusSubmitting()) return;
    this.stimulusSubmitting.set(true);
    this.error.set('');

    const pending = this.pendingUploadFile();
    if (pending) {
      this.api
        .uploadAndCreateStimulus(pending, { ...this.stimulus })
        .subscribe({
          next: (item) => {
            this.stimuli.update((items) => [item, ...items]);
            this.stimuliPage.set(1);
            this.stimulusSubmitting.set(false);
            this.resetStimulusForm();
            this.loadAvailableMedia();
            this.inspectSuccess.set(
              this.lang.currentLang() === 'th'
                ? 'บันทึกไฟล์และลงทะเบียนสื่อกระตุ้นสำเร็จ'
                : 'Stimulus video persisted and registered successfully',
            );
            setTimeout(() => this.inspectSuccess.set(''), 4000);
          },
          error: (err) => this.fail(err, this.stimulusSubmitting),
        });
    } else {
      this.api.createStimulus({ ...this.stimulus }).subscribe({
        next: (item) => {
          this.stimuli.update((items) => [item, ...items]);
          this.stimuliPage.set(1);
          this.stimulusSubmitting.set(false);
          this.resetStimulusForm();
          this.inspectSuccess.set(
            this.lang.currentLang() === 'th'
              ? 'ลงทะเบียนสื่อกระตุ้นสำเร็จ'
              : 'Stimulus registered successfully',
          );
          setTimeout(() => this.inspectSuccess.set(''), 4000);
        },
        error: (err) => this.fail(err, this.stimulusSubmitting),
      });
    }
  }

  resetStimulusForm(): void {
    this.stimulus = {
      title: '',
      file_path: '',
      checksum: '',
      duration_seconds: 45,
      target_quadrant: 'positive_low' as EmotionQuadrant,
      approval_state: 'draft' as StimulusApprovalState,
      stimulus_set_version: 'v1',
    };
    this.pendingUploadFile.set(null);
  }

  clearPendingFile(): void {
    this.pendingUploadFile.set(null);
    this.stimulus.file_path = '';
    this.stimulus.checksum = '';
    this.stimulus.duration_seconds = 45;
    this.inspectSuccess.set('');
    this.inspectError.set('');
  }

  createSession(): void {
    if (
      !this.hasActiveParticipant() ||
      this.sessionParticipantId === null ||
      this.sessionSubmitting()
    )
      return;
    this.sessionSubmitting.set(true);
    this.error.set('');
    this.api
      .createSession({
        participant_id: this.sessionParticipantId,
        device_id: this.deviceId.trim() || null,
        device_name: this.deviceName.trim() || null,
      })
      .subscribe({
        next: (item) => {
          this.sessions.update((items) => [item, ...items]);
          this.sessionSubmitting.set(false);
        },
        error: (err) => this.fail(err, this.sessionSubmitting),
      });
  }

  canWithdrawParticipant(participant: DatasetParticipant): boolean {
    return (
      participant.state === 'active' &&
      !this.hasCompletedSession(participant.id)
    );
  }

  openWithdrawModal(p: DatasetParticipant): void {
    if (!this.canWithdrawParticipant(p)) return;
    this.participantToWithdraw.set(p);
  }

  closeWithdrawModal(): void {
    this.participantToWithdraw.set(null);
  }

  confirmWithdraw(): void {
    const p = this.participantToWithdraw();
    if (!p || this.participantWithdrawing()) return;
    this.participantWithdrawing.set(true);
    this.error.set('');
    this.api.withdrawParticipant(p.id).subscribe({
      next: (updated) => {
        this.participants.update((list) =>
          list.map((item) => (item.id === updated.id ? updated : item)),
        );
        this.sessions.update((list) =>
          list.map((sess) =>
            sess.participant_id === updated.id &&
            [
              'preparation',
              'baseline',
              'ready',
              'in_progress',
              'interrupted',
            ].includes(sess.state)
              ? { ...sess, state: 'withdrawn' }
              : sess,
          ),
        );
        this.participantWithdrawing.set(false);
        this.participantToWithdraw.set(null);
      },
      error: (err) => {
        this.participantWithdrawing.set(false);
        this.fail(err);
      },
    });
  }

  loadAvailableMedia(): void {
    this.api.getAvailableStimuliFiles().subscribe({
      next: (res) => this.availableMediaFiles.set(res.files),
      error: () => {},
    });
  }

  autoDetectStimulus(): void {
    const path = this.stimulus.file_path.trim();
    if (!path || this.inspectingMedia()) return;
    this.inspectingMedia.set(true);
    this.inspectError.set('');
    this.inspectSuccess.set('');
    this.api.inspectStimulusFile(path).subscribe({
      next: (res) => {
        this.inspectingMedia.set(false);
        this.stimulus.checksum = res.checksum;
        this.stimulus.duration_seconds = res.duration_seconds;
        if (res.suggested_quadrant) {
          this.stimulus.target_quadrant =
            res.suggested_quadrant as EmotionQuadrant;
        }
        if (!this.stimulus.title.trim()) {
          const base =
            path
              .split('/')
              .pop()
              ?.replace(/\.[^/.]+$/, '') || 'Stimulus';
          const capitalized =
            base.charAt(0).toUpperCase() +
            base.slice(1).replace(/([0-9]+)/g, ' $1');
          this.stimulus.title = capitalized;
        }
        this.inspectSuccess.set(
          `อ่านข้อมูลสำเร็จ: ความยาว ${res.duration_seconds}s, Checksum คำนวณเรียบร้อย`,
        );
        setTimeout(() => this.inspectSuccess.set(''), 4000);
      },
      error: (err) => {
        this.inspectingMedia.set(false);
        this.inspectError.set(toThaiError(err));
      },
    });
  }

  onSelectAvailableFile(file: string): void {
    this.pendingUploadFile.set(null);
    this.stimulus.file_path = file;
    this.autoDetectStimulus();
  }

  onSelectLibraryFile(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const file = select.value;
    if (file) {
      this.onSelectAvailableFile(file);
    }
  }

  async onFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    const file = input.files[0];
    this.inspectError.set('');
    this.inspectSuccess.set('');
    this.uploadingMedia.set(true);

    try {
      const checksum = await this.calculateSha256(file);
      const duration = await this.getVideoDuration(file);

      this.uploadingMedia.set(false);
      this.pendingUploadFile.set(file);
      this.stimulus.checksum = checksum;
      this.stimulus.duration_seconds = duration;

      const lower = file.name.toLowerCase();
      if (lower.includes('relax') || lower.includes('calm')) {
        this.stimulus.target_quadrant = 'positive_low';
      } else if (
        lower.includes('excit') ||
        lower.includes('happy') ||
        lower.includes('joy')
      ) {
        this.stimulus.target_quadrant = 'positive_high';
      } else if (
        lower.includes('stress') ||
        lower.includes('fear') ||
        lower.includes('anger')
      ) {
        this.stimulus.target_quadrant = 'negative_high';
      } else if (lower.includes('sad') || lower.includes('depress')) {
        this.stimulus.target_quadrant = 'negative_low';
      }

      this.stimulus.file_path = `${this.stimulus.target_quadrant}/${file.name}`;

      if (!this.stimulus.title.trim()) {
        const base = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
        const capitalized =
          base.charAt(0).toUpperCase() +
          base.slice(1).replace(/([0-9]+)/g, ' $1');
        this.stimulus.title = capitalized;
      }

      const isTh = this.lang.currentLang() === 'th';
      if (duration < 40 || duration > 60) {
        this.inspectError.set(
          isTh
            ? `ความยาววิดีโอคือ ${duration} วินาที (มาตรฐานต้องอยู่ระหว่าง 40–60 วินาที)`
            : `Video duration is ${duration}s (required range: 40–60 seconds)`,
        );
      } else {
        this.inspectSuccess.set(
          isTh
            ? `เตรียมไฟล์เรียบร้อย: ความยาว ${duration} วินาที คำนวณรหัสตรวจสอบแล้ว (ไฟล์จะบันทึกเข้าเซิร์ฟเวอร์จริงเมื่อกดลงทะเบียน)`
            : `File ready: Duration ${duration}s, SHA-256 computed. File will be persisted upon registration.`,
        );
      }
      input.value = '';
    } catch (err) {
      this.uploadingMedia.set(false);
      input.value = '';
      this.inspectError.set(toThaiError(err));
    }
  }

  private calculateSha256(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const buffer = reader.result as ArrayBuffer;
          if (crypto?.subtle) {
            const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            const hashHex = hashArray
              .map((b) => b.toString(16).padStart(2, '0'))
              .join('');
            resolve(hashHex);
          } else {
            resolve('a'.repeat(64));
          }
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(file);
    });
  }

  private getVideoDuration(file: File): Promise<number> {
    return new Promise((resolve) => {
      if (typeof document === 'undefined') {
        resolve(50.0);
        return;
      }
      const video = document.createElement('video');
      video.preload = 'metadata';
      const url = URL.createObjectURL(file);
      video.src = url;
      video.onloadedmetadata = () => {
        URL.revokeObjectURL(url);
        const duration = Math.round(video.duration * 100) / 100;
        resolve(duration || 50.0);
      };
      video.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(50.0);
      };
    });
  }

  updateStimulusApproval(
    stimulus: EmotionStimulus,
    newState: StimulusApprovalState,
  ): void {
    if (this.updatingStimulusId() !== null) return;
    this.updatingStimulusId.set(stimulus.id);
    this.error.set('');
    this.api.updateStimulusApproval(stimulus.id, newState).subscribe({
      next: (updated) => {
        this.stimuli.update((list) =>
          list.map((item) => (item.id === updated.id ? updated : item)),
        );
        this.updatingStimulusId.set(null);
      },
      error: (err) => {
        this.updatingStimulusId.set(null);
        this.fail(err);
      },
    });
  }

  private loadOverview(): void {
    this.overviewLoading.set(true);
    this.api.getOverview().subscribe({
      next: (value) => {
        this.overview.set(value);
        this.overviewLoading.set(false);
      },
      error: (err) => {
        this.overviewLoading.set(false);
        this.fail(err);
      },
    });
  }
  private loadParticipants(): void {
    this.participantsLoading.set(true);
    this.api.listParticipants().subscribe({
      next: (value) => {
        this.participants.set(value.items);
        this.participantsLoading.set(false);
      },
      error: (err) => {
        this.participantsLoading.set(false);
        this.fail(err);
      },
    });
  }
  private loadStimuli(): void {
    this.stimuliLoading.set(true);
    this.api.listStimuli().subscribe({
      next: (value) => {
        this.stimuli.set(value.items);
        this.stimuliPage.set(
          Math.min(Math.max(1, this.stimuliPage()), this.totalStimuliPages()),
        );
        this.stimuliLoading.set(false);
      },
      error: (err) => {
        this.stimuliLoading.set(false);
        this.fail(err);
      },
    });
  }
  private loadSessions(): void {
    this.sessionsLoading.set(true);
    this.api.listSessions().subscribe({
      next: (value) => {
        this.sessions.set(value.items);
        this.sessionsLoading.set(false);
      },
      error: (err) => {
        this.sessionsLoading.set(false);
        this.fail(err);
      },
    });
  }
  private fail(err: unknown, busy?: { set(value: boolean): void }): void {
    busy?.set(false);
    this.error.set(toThaiError(err));
  }
}
