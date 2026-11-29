import { Injectable, signal } from '@angular/core';

export type Language = 'th' | 'en';

interface Dictionary {
  [key: string]: {
    th: string;
    en: string;
  };
}

export const TRANSLATIONS: Dictionary = {
  // Navigation & Shell
  'nav.admin': { th: 'แผงควบคุมระบบแอดมิน', en: 'Admin Dashboard' },
  'nav.dashboard': { th: 'แผงควบคุม', en: 'Dashboard' },
  'nav.personas': { th: 'จัดการตัวละคร', en: 'Characters' },
  'nav.create': { th: 'สร้างเรื่องราวคลื่นสมอง', en: 'Create Dream' },
  'nav.history': { th: 'ประวัติเรื่องราว', en: 'Timeline' },
  'nav.logout': { th: 'ออกจากระบบ', en: 'Logout' },
  'nav.logout_confirm_title': { th: 'ยืนยันการออกจากระบบ', en: 'Sign out?' },
  'nav.logout_confirm_description': {
    th: 'คุณจะต้องเข้าสู่ระบบอีกครั้งเพื่อใช้งานต่อ',
    en: 'You will need to sign in again to continue using Dream Comicverse.',
  },
  'nav.logout_cancel': { th: 'ยกเลิก', en: 'Cancel' },
  'nav.logout_confirm': { th: 'ออกจากระบบ', en: 'Sign out' },
  'muse.status': { th: 'สถานะเครื่อง MUSE', en: 'MUSE STATUS' },

  // Authentication
  'auth.email': { th: 'อีเมล', en: 'Email Address' },
  'auth.password': { th: 'รหัสผ่าน', en: 'Password' },
  'auth.login.email_placeholder': { th: 'you@example.com', en: 'you@example.com' },
  'auth.login.password_placeholder': { th: 'กรอกรหัสผ่าน', en: 'Enter your password' },
  'auth.login.submit': { th: 'เข้าสู่ระบบ', en: 'Sign in' },
  'auth.login.loading': { th: 'กำลังเข้าสู่ระบบ...', en: 'Signing in...' },
  'auth.login.no_account': { th: 'ยังไม่มีบัญชี?', en: "Don't have an account?" },
  'auth.login.create_account': { th: 'สมัครสมาชิก', en: 'Create account' },
  'auth.login.invalid_role': {
    th: 'บัญชีนี้ไม่มีสิทธิ์เข้าใช้งานระบบ',
    en: 'This account does not have permission to access the system.',
  },
  'auth.login.fallback_error': {
    th: 'เข้าสู่ระบบไม่สำเร็จ กรุณาตรวจสอบอีเมลและรหัสผ่าน',
    en: 'Sign-in failed. Please check your email and password.',
  },
  'auth.register.title': { th: 'สร้างบัญชีใหม่', en: 'Create your account' },
  'auth.register.subtitle': {
    th: 'เริ่มสร้างการ์ตูนจากคลื่นสมองของคุณ',
    en: 'Start creating comics from your brainwaves',
  },
  'auth.register.username': { th: 'ชื่อผู้ใช้', en: 'Username' },
  'auth.register.username_placeholder': {
    th: 'ชื่อผู้ใช้ (อย่างน้อย 3 ตัวอักษร)',
    en: 'Choose a username (at least 3 characters)',
  },
  'auth.register.email_placeholder': { th: 'your@email.com', en: 'your@email.com' },
  'auth.register.password_placeholder': {
    th: 'อย่างน้อย 8 ตัวอักษร',
    en: 'At least 8 characters',
  },
  'auth.register.submit': { th: 'สมัครสมาชิก', en: 'Create account' },
  'auth.register.loading': { th: 'กำลังสมัคร...', en: 'Creating account...' },
  'auth.register.success': {
    th: 'สมัครสมาชิกสำเร็จ! กำลังพาไปหน้าเข้าสู่ระบบ...',
    en: 'Account created! Redirecting you to sign in...',
  },
  'auth.register.have_account': { th: 'มีบัญชีแล้ว?', en: 'Already have an account?' },
  'auth.register.sign_in': { th: 'เข้าสู่ระบบ', en: 'Sign in' },
  'auth.register.fallback_error': {
    th: 'สมัครสมาชิกไม่สำเร็จ',
    en: 'Could not create your account.',
  },

  // User Dashboard
  'dashboard.kicker': {
    th: 'ดรีมคอมิกเวิร์ส · สตูดิโอสร้างการ์ตูนจากคลื่นสมอง',
    en: 'DREAM COMICVERSE · CREATIVE HEADSET STUDIO',
  },
  'dashboard.title': {
    th: 'คลื่นสมองสู่การ์ตูน 4 ช่อง',
    en: 'Brainwave to Comic Studio',
  },
  'dashboard.welcome': {
    th: 'สร้างการ์ตูน 4 ช่องจากอารมณ์ที่วิเคราะห์ผ่านคลื่นสมอง โดยเชื่อม Muse 2, Gemini และ ComfyUI เข้าด้วยกัน',
    en: 'Generate 4-panel AI comics from brainwave emotion analysis with Muse 2, Gemini, and ComfyUI.',
  },
  'dashboard.create_new': {
    th: 'เริ่มสร้างการ์ตูนจากคลื่นสมอง',
    en: 'Start EEG Session',
  },
  'dashboard.view_history': { th: 'ดูประวัติผลงาน', en: 'View History' },
  'dashboard.available': { th: 'บริการพร้อมใช้งาน', en: 'Service Available' },
  'dashboard.unavailable': {
    th: 'บริการไม่พร้อมใช้งาน',
    en: 'Service Unavailable',
  },
  'dashboard.checked': { th: 'Checked', en: 'Checked' },
  'dashboard.not_checked': { th: 'ยังไม่ได้ตรวจสอบ', en: 'Not checked yet' },
  'dashboard.char_studio': { th: 'ตัวละครของฉัน', en: 'Character Studio' },
  'dashboard.add_persona': { th: '+ เพิ่มตัวละคร', en: '+ Add Persona' },
  'dashboard.recent_results': { th: 'ผลงานล่าสุด', en: 'Recent Results' },
  'dashboard.all_comics': { th: 'ดูทั้งหมด', en: 'All comics' },
  'dashboard.no_comics_yet': {
    th: 'ยังไม่มีผลงานล่าสุด กด Start EEG Session เพื่อสร้างคอมิกแรก',
    en: 'No recent comics yet. Click Start EEG Session to generate your first comic.',
  },
  'dashboard.no_personas_yet': {
    th: 'ยังไม่มีตัวละคร — เพิ่ม Persona เพื่อให้คอมิกคุมหน้าตาและชุดได้สม่ำเสมอ',
    en: 'No personas yet — add a Persona to keep character design consistent across panels.',
  },
  'dashboard.persona_name': { th: 'Character name', en: 'Character name' },
  'dashboard.persona_detail': { th: 'Persona detail', en: 'Persona detail' },
  'dashboard.art_style': { th: 'Art style', en: 'Art style' },
  'dashboard.save_persona': { th: 'Save Persona', en: 'Save Persona' },
  'dashboard.cancel': { th: 'Cancel', en: 'Cancel' },
  'dashboard.edit': { th: 'Edit', en: 'Edit' },

  // Persona Page
  'persona.title': {
    th: 'จัดการตัวละคร',
    en: 'Persona Manager',
  },
  'persona.add_new': { th: '+ สร้างตัวละครใหม่', en: '+ Add New Persona' },
  'persona.edit': { th: 'แก้ไขตัวละคร', en: 'Edit Persona' },
  'persona.create_title': { th: 'สร้างตัวละครใหม่', en: 'Create New Persona' },
  'persona.name': { th: 'ชื่อตัวละคร', en: 'Character Name' },
  'persona.appearance': { th: 'รูปลักษณ์ภายนอก', en: 'Appearance Details' },
  'persona.basic_info': { th: 'ข้อมูลพื้นฐาน', en: 'Basic Info' },
  'persona.age': { th: 'อายุ', en: 'Age' },
  'persona.gender': { th: 'เพศ', en: 'Gender' },
  'persona.outfit': { th: 'สไตล์การแต่งตัว', en: 'Outfit Style' },
  'persona.distinctive': { th: 'จุดเด่นเฉพาะตัว', en: 'Distinctive Features' },
  'persona.face': { th: 'ลักษณะหน้าตา', en: 'Face Features' },
  'persona.hair': { th: 'ทรงผม', en: 'Hairstyle' },
  'persona.style': { th: 'สไตล์ภาพ', en: 'Art Style' },
  'persona.save': { th: 'บันทึกตัวละคร', en: 'Save Persona' },
  'persona.cancel': { th: 'ยกเลิก', en: 'Cancel' },
  'persona.delete': { th: 'ลบ', en: 'Delete' },
  'persona.no_personas': {
    th: 'ยังไม่มีตัวละคร',
    en: 'No Personas Registered',
  },
  'persona.no_personas_desc': {
    th: 'สร้างตัวละครเพื่อให้คอมิกมีหน้าตาสม่ำเสมอทุกช่อง',
    en: 'Create a persona to keep your comic characters consistent across panels.',
  },
  'persona.create_first': {
    th: '+ สร้างตัวละครแรก',
    en: '+ Create First Persona',
  },
  'persona.no_detail': { th: 'ยังไม่มีรายละเอียด', en: 'No details added yet' },

  // History Page
  'history.title': { th: 'ประวัติผลงาน', en: 'Comic History' },
  'history.new_comic': { th: '+ สร้างการ์ตูนใหม่', en: '+ New Comic' },
  'history.no_comics': { th: 'ยังไม่มีผลงาน', en: 'No Comics Yet' },
  'history.no_comics_desc': {
    th: 'เริ่มสร้างการ์ตูนจากคลื่นสมองของคุณ',
    en: 'Start generating comics from your EEG brainwaves.',
  },
  'history.start_now': { th: 'เริ่มเลย!', en: 'Start Now!' },
  'history.load_more': { th: 'โหลดเพิ่มเติม', en: 'Load More' },

  // Admin Dashboard
  'admin.title': { th: 'แผงควบคุมระบบแอดมิน', en: 'Admin Dashboard' },
  'admin.subtitle': {
    th: 'การจัดการระบบและวิเคราะห์ข้อมูลอารมณ์คลื่นสมอง',
    en: 'System management and subconscious data analytics',
  },
  'admin.tab_stats': { th: 'ตรวจสอบสถิติ', en: 'Check Statistics' },
  'admin.tab_users': { th: 'จัดการผู้ใช้งาน', en: 'Manage Users' },
  'admin.tab_dataset': { th: 'จัดการชุดข้อมูล EEG', en: 'Manage EEG Dataset' },
  'admin.total_comics': { th: 'จำนวนคอมิกทั้งหมด', en: 'Total Comics' },
  'admin.avg_rating': { th: 'ความพึงพอใจเฉลี่ย', en: 'Avg Satisfaction' },
  'admin.active_users': { th: 'ผู้ใช้งานที่มีกิจกรรม', en: 'Active Users' },
  'admin.eeg_samples': { th: 'ตัวอย่างชุดข้อมูล EEG', en: 'EEG Samples' },
  'admin.ready_training': {
    th: 'พร้อมสำหรับการเทรน',
    en: 'Ready for training',
  },
  'admin.emotion_dist': {
    th: 'สัดส่วนกระจายอารมณ์',
    en: 'Emotion Distribution',
  },
  'admin.sys_activity': {
    th: 'กิจกรรมในระบบ (7 วัน)',
    en: 'System Activity (7 Days)',
  },
  'admin.manage_users': { th: 'จัดการผู้ใช้งาน', en: 'Manage Users' },
  'admin.add_user': { th: 'เพิ่มผู้ใช้งาน', en: 'Add User' },
  'admin.col_user': { th: 'ผู้ใช้งาน', en: 'USER' },
  'admin.col_role': { th: 'บทบาท', en: 'ROLE' },
  'admin.col_status': { th: 'สถานะ', en: 'STATUS' },
  'admin.col_status_val': { th: 'ใช้งาน', en: 'ACTIVE' },
  'admin.col_joined': { th: 'วันที่เข้าร่วม', en: 'JOINED' },
  'admin.col_actions': { th: 'การจัดการ', en: 'ACTIONS' },
  'admin.dataset_mgmt': {
    th: 'การจัดการชุดข้อมูลคลื่นสมอง',
    en: 'EEG Dataset Management',
  },
  'admin.dataset_desc': {
    th: 'จัดการผู้เข้าร่วมทดลองแบบไม่ระบุชื่อ, สื่อกระตุ้นที่อนุมัติแล้ว และรอบการเก็บข้อมูลคลื่นสมอง',
    en: 'Manage pseudonymous participants, approved stimuli, and collection sessions.',
  },
  'admin.open_dataset': {
    th: 'เปิดระบบรวบรวมชุดข้อมูลคลื่นสมอง',
    en: 'Open EEG Dataset Collection',
  },

  // Dataset Collection
  'dataset.title': {
    th: 'ระบบรวบรวมข้อมูลคลื่นสมอง',
    en: 'EEG Dataset Collection',
  },
  'dataset.subtitle': {
    th: 'เตรียมผู้เข้าร่วมการทดลอง สื่อกระตุ้น และรอบการเก็บข้อมูลคลื่นสมองสำหรับวิจัย',
    en: 'Prepare pseudonymous participants, stimuli, and collection sessions.',
  },
  'dataset.notice': {
    th: 'สำหรับการวิจัยและต้นแบบเพื่อความบันเทิง ไม่ใช่การวินิจฉัยทางการแพทย์',
    en: 'Entertainment and prototype research only — not medical diagnosis or treatment.',
  },
  'dataset.summary_title': {
    th: 'สรุปภาพรวมการเก็บข้อมูล',
    en: 'Collection Summary Overview',
  },
  'dataset.tab_overview': { th: 'ภาพรวม', en: 'Overview' },
  'dataset.tab_participants': {
    th: 'ผู้เข้าร่วมการทดลอง',
    en: 'Participants',
  },
  'dataset.tab_stimuli': { th: 'สื่อกระตุ้น', en: 'Stimuli' },
  'dataset.tab_sessions': { th: 'รอบการเก็บข้อมูล', en: 'Sessions' },
  'dataset.overview': { th: 'ภาพรวม', en: 'Overview' },
  'dataset.participants': {
    th: 'ผู้เข้าร่วมการทดลอง',
    en: 'Participants',
  },
  'dataset.stimuli': { th: 'สื่อกระตุ้น', en: 'Stimuli' },
  'dataset.sessions': { th: 'รอบการเก็บข้อมูล', en: 'Sessions' },
  'dataset.trials': { th: 'รอบทดสอบ', en: 'Trials' },
  'dataset.pending': { th: 'รอการตรวจสอบ', en: 'Pending Review' },
  'dataset.register_participant': {
    th: 'ลงทะเบียนผู้เข้าร่วม',
    en: 'Register Participant',
  },
  'dataset.register_new_participant': {
    th: 'ลงทะเบียนผู้เข้าร่วมทดลองใหม่',
    en: 'Register New Participant',
  },
  'dataset.auto_code_notice': {
    th: 'ระบบจะสร้างรหัสระบุตัวตนแบบไม่ระบุชื่อ (เช่น P001, P002) ให้อัตโนมัติ',
    en: 'The system automatically generates pseudonymous participant IDs (e.g. P001, P002).',
  },
  'dataset.consent_checkbox': {
    th: 'ผู้เข้าร่วมได้รับการยืนยันและยินยอมให้บันทึกข้อมูลแล้ว',
    en: 'Participant has confirmed consent for research data collection.',
  },
  'dataset.participant_list': {
    th: 'รายชื่อผู้เข้าร่วมทดลอง',
    en: 'Participant List',
  },
  'dataset.register_stimulus': {
    th: 'ลงทะเบียนสื่อกระตุ้น',
    en: 'Register Stimulus',
  },
  'dataset.register_stimulus_title': {
    th: 'ลงทะเบียนสื่อกระตุ้น',
    en: 'Register Stimulus',
  },
  'dataset.stimulus_title_label': {
    th: 'ชื่อสื่อกระตุ้น',
    en: 'Stimulus Title',
  },
  'dataset.media_path_label': {
    th: 'ไฟล์สื่อ หรือ ที่อยู่อ้างอิง',
    en: 'Media File / Reference',
  },
  'dataset.checksum_label': {
    th: 'รหัสตรวจสอบ SHA-256',
    en: 'SHA-256 Checksum',
  },
  'dataset.duration_label': {
    th: 'ระยะเวลาคลิป',
    en: 'Clip Duration',
  },
  'dataset.target_quadrant_label': {
    th: 'เป้าหมายอารมณ์',
    en: 'Target Emotion Quadrant',
  },
  'dataset.approval_state_label': {
    th: 'สถานะอนุมัติ',
    en: 'Approval State',
  },
  'dataset.version_label': {
    th: 'เวอร์ชันชุดสื่อกระตุ้น',
    en: 'Stimulus Set Version',
  },
  'dataset.all_stimuli_list': {
    th: 'รายการสื่อกระตุ้นทั้งหมด',
    en: 'All Stimuli List',
  },
  'dataset.no_stimuli': {
    th: 'ยังไม่มีสื่อกระตุ้นในระบบ',
    en: 'No stimuli registered yet',
  },
  'dataset.create_session': {
    th: 'สร้างรอบการเก็บข้อมูลใหม่',
    en: 'Create Collection Session',
  },
  'dataset.start_resume': { th: 'เริ่ม / ดำเนินการต่อ', en: 'Start / Resume' },

  // EEG Session
  'session.step1': { th: '1. เชื่อมต่ออุปกรณ์', en: '1. Device Connection' },
  'session.step2': { th: '2. ตรวจสัญญาณ & สวมใส่', en: '2. Signal & Fitting' },
  'session.step3': { th: '3. บันทึกอารมณ์', en: '3. Emotion Recording' },
  'session.step4': { th: '4. สร้างการ์ตูนคอมิก', en: '4. Generate Comic' },
  'session.kicker': { th: 'ระบบสร้างการ์ตูนคลื่นสมอง', en: 'Create Dream' },
  'session.connect_title': {
    th: 'เชื่อมต่ออุปกรณ์ Muse 2',
    en: 'Connect Muse 2 Headset',
  },
  'session.connect_subtitle': {
    th: 'เตรียมอุปกรณ์ให้พร้อมก่อนเริ่มสร้างเรื่องราว',
    en: 'Prepare your headset before starting story generation.',
  },
  'session.scan_btn': { th: 'ค้นหาอุปกรณ์ Muse', en: 'Scan for Muse' },
  'session.scanning': { th: 'กำลังค้นหา Muse…', en: 'Scanning for Muse…' },
  'session.connect_btn': {
    th: 'เชื่อมต่ออุปกรณ์ที่เลือก',
    en: 'Connect Selected Headset',
  },
  'session.fitting_guide': {
    th: 'ปรับสายคาดให้พอดี',
    en: 'Adjust Headband Fitting',
  },
  'session.fitting_desc': {
    th: 'ขยับสายคาด Muse 2 ให้เซนเซอร์ทั้ง 4 จุดสัมผัสผิวแน่นสนิท',
    en: 'Position Muse 2 headband so all 4 sensors make solid skin contact.',
  },
  'session.fit_tip1': {
    th: 'เปิดบริเวณหน้าผากและหลังหูไม่ให้เส้นผมบัง',
    en: 'Clear hair from forehead and behind ears.',
  },
  'session.fit_tip2': {
    th: 'วางสายคาดให้กระชับแต่ไม่แน่นจนเกินไป',
    en: 'Position headband snugly but comfortably.',
  },
  'session.fit_tip3': {
    th: 'นั่งนิ่งและผ่อนคลายขณะตรวจสัญญาณ',
    en: 'Remain calm and relaxed during signal check.',
  },
  'session.start_baseline': {
    th: 'เริ่มบันทึกค่าพื้นฐาน (ลืมตา / หลับตา)',
    en: 'Start Baseline Recording (Eyes Open / Closed)',
  },
  'session.waiting_sensors': {
    th: 'รอสัญญาณให้พร้อมครบ 4 จุด',
    en: 'Waiting for all 4 sensors',
  },

  // EEG Session — READY stage
  'session.ready_eyebrow': {
    th: 'Story Prompt และตัวละคร',
    en: 'Story Prompt & Persona',
  },
  'session.ready_title': {
    th: 'พร้อมบันทึกคลื่นสมอง',
    en: 'Ready to Record EEG Stream',
  },
  'session.ready_desc': {
    th: 'ป้อนเรื่องราวที่ต้องการและเลือกตัวละครก่อนเริ่มบันทึก EEG 30 วินาที',
    en: 'Enter your story prompt and select a persona before starting 30s EEG stream recording.',
  },
  'session.story_prompt_label': {
    th: 'เรื่องราวที่ต้องการ',
    en: 'Story prompt',
  },
  'session.story_placeholder': {
    th: 'เช่น เด็กหญิงพบหนังสือเวทย์ที่เรืองแสงและถูกดูดเข้าไปในโลกฝัน...',
    en: 'e.g. A young girl finds a glowing magic book and gets pulled into a dream world...',
  },
  'session.persona_label': { th: 'ตัวละคร (Persona)', en: 'Persona' },
  'session.persona_none': { th: 'ไม่เลือกตัวละคร', en: 'No persona selected' },
  'session.start_recording': {
    th: 'เริ่มบันทึก EEG Stream',
    en: 'Start Recording Stream',
  },

  // EEG Session — RECORD stage
  'session.record_eyebrow': {
    th: 'กำลังบันทึก EEG Stream',
    en: 'EEG Recording Stream',
  },
  'session.record_title': {
    th: 'กำลังบันทึก EEG สะอาด 30 วินาที',
    en: 'Recording 30s Clean EEG',
  },
  'session.record_paused_title': {
    th: 'หยุดชั่วคราว — สัญญาณไม่นิ่ง',
    en: 'Paused by signal quality',
  },
  'session.record_desc': {
    th: 'นับเฉพาะวินาทีที่สัญญาณสะอาดครบทั้ง 4 ช่องเท่านั้น',
    en: 'Only good quality seconds across all 4 channels count toward the 30s target.',
  },
  'session.record_wall_clock': { th: 'เวลารวม', en: 'Wall clock' },
  'session.record_paused_msg': {
    th: 'สัญญาณไม่นิ่ง กรุณาปรับสายคาด Muse 2 ให้เซนเซอร์เขียวครบ 4 จุด',
    en: 'Signal noisy — please adjust Muse 2 headband until all 4 sensors show green.',
  },
  'session.cancel_session': { th: 'ยกเลิก Session', en: 'Cancel Session' },
  'session.retry_recording': { th: 'ลองบันทึกใหม่', en: 'Retry Recording' },

  // EEG Session — EMOTION stage
  'session.emotion_eyebrow': {
    th: 'วิเคราะห์อารมณ์จาก EEG',
    en: 'EEG Emotion Analysis',
  },
  'session.emotion_title': {
    th: 'ยืนยันอารมณ์ที่ตรวจพบ',
    en: 'Confirm Emotion Classification',
  },
  'session.emotion_confirm_desc': {
    th: 'ยืนยันอารมณ์เพื่อสร้างการ์ตูนคอมิกผ่าน ComfyUI และ Gemini',
    en: 'Confirm emotion to generate comic panels via ComfyUI & Gemini',
  },
  'session.generate_comic_btn': {
    th: 'สร้างการ์ตูนด้วย ComfyUI',
    en: 'Generate Comic with ComfyUI',
  },
  'session.remeasure_btn': { th: 'วัดซ้ำอีกครั้ง', en: 'Remeasure' },

  // EEG Session — GENERATE stage
  'session.generate_eyebrow': {
    th: 'ComfyUI & Gemini Pipeline',
    en: 'ComfyUI & Gemini Pipeline',
  },
  'session.generate_title': {
    th: 'กำลังสร้างการ์ตูนฝัน',
    en: 'Creating your Dream Comic',
  },
  'session.gen_step1': { th: 'วิเคราะห์อารมณ์ EEG', en: 'Analyze EEG Emotion' },
  'session.gen_step2': {
    th: 'สร้างเรื่องราวด้วย Gemini',
    en: 'Create Story with Gemini',
  },
  'session.gen_step3': {
    th: 'สร้างภาพด้วย ComfyUI',
    en: 'Generate Comic Panels via ComfyUI',
  },
  'session.gen_step4': { th: 'บันทึกผลลัพธ์', en: 'Save Result' },
  'session.gen_loading': {
    th: 'กำลังสร้างการ์ตูน 4 ช่องผ่าน Local ComfyUI pipeline...',
    en: 'Generating 4-panel comic via Local ComfyUI pipeline...',
  },

  // EEG Session — device connect step
  'session.step1_kicker': { th: 'ขั้นตอนที่ 1', en: 'Step 1' },
  'session.connect_h2': {
    th: 'เชื่อมต่อ Muse 2 ผ่าน Web Bluetooth',
    en: 'Connect Muse 2 via Web Bluetooth',
  },
  'session.connect_desc': {
    th: 'กดปุ่มด้านล่าง — เบราว์เซอร์จะเปิดหน้าต่างให้เลือก Muse 2 ของคุณ',
    en: 'Click the button below — your browser will open a device picker for Muse 2.',
  },
  'session.no_bt': {
    th: 'เบราว์เซอร์นี้ไม่รองรับ Web Bluetooth — กรุณาใช้ Chrome หรือ Edge',
    en: 'Web Bluetooth is not supported — please use Chrome or Edge.',
  },
  'session.connecting_msg': {
    th: 'กำลังเชื่อมต่อ Muse 2…',
    en: 'Connecting to Muse 2…',
  },
  'session.connecting_hint': {
    th: 'เปิด Muse 2 ให้ไฟกะพริบ แล้วเลือกในหน้าต่างที่ปรากฏขึ้น',
    en: 'Power on Muse 2 (blinking light) then select it in the popup.',
  },

  // EEG Session — baseline fixation
  'session.baseline_eyes_open_eyebrow': {
    th: 'การวัดค่าพื้นฐาน 1 จาก 2 : ลืมตา',
    en: 'Baseline 1 of 2 : Eyes Open',
  },
  'session.baseline_eyes_closed_eyebrow': {
    th: 'การวัดค่าพื้นฐาน 2 จาก 2 : หลับตา',
    en: 'Baseline 2 of 2 : Eyes Closed',
  },
  'session.baseline_eyes_open_title': {
    th: 'ลืมตาและมองจุดกึ่งกลาง (60 วินาที)',
    en: 'Eyes Open & Look at Center (60s)',
  },
  'session.baseline_eyes_closed_title': {
    th: 'หลับตาและอยู่นิ่ง (60 วินาที)',
    en: 'Eyes Closed & Rest Quietly (60s)',
  },
  'session.baseline_eyes_open_desc': {
    th: 'นั่งผ่อนคลาย ลืมตามองตรงไปข้างหน้า ระบบต้องการเวลารวม 60 วินาที และคลื่นสะอาดอย่างน้อย 30 วินาที',
    en: 'Relax, keep eyes open looking straight. Requires 60s total with at least 30s clean signal.',
  },
  'session.baseline_eyes_closed_desc': {
    th: 'หลับตาสบายๆ หายใจเข้าออกช้าๆ ระบบต้องการเวลารวม 60 วินาที และคลื่นสะอาดอย่างน้อย 30 วินาที',
    en: 'Close eyes comfortably and breathe gently. Requires 60s total with at least 30s clean signal.',
  },
  'session.baseline_wall_left': {
    th: 'วินาทีเวลารวม (Wall clock)',
    en: 'wall seconds left',
  },
  'session.baseline_clean_goal': {
    th: 'วินาทีคลื่นสะอาด (เป้าหมาย 30 วิ)',
    en: 'clean seconds (goal: 30s)',
  },
  'session.baseline_clean_progress': {
    th: 'ความคืบหน้าคลื่นสะอาด',
    en: 'Clean Signal Progress',
  },
  'session.baseline_noisy': {
    th: 'สัญญาณบางจุดไม่นิ่ง กรุณานิ่งไว้เพื่อให้คลื่นสะอาดนับต่อ',
    en: 'Signal noise detected. Please hold still to continue accumulating clean seconds.',
  },
  'session.baseline_30s_done': {
    th: 'คลื่นสะอาดครบ 30 วินาทีแล้ว กำลังบันทึกให้ครบเวลา 60 วินาที...',
    en: '30s clean signal reached! Completing 60s total window...',
  },
  'session.baseline_fixation_label': {
    th: 'มองจุดนี้ / Focus here',
    en: 'Focus here',
  },

  // EEG Session — misc
  'session.muse_connected': { th: 'Muse เชื่อมต่อแล้ว', en: 'Muse Connected' },
  'session.muse_setup': { th: 'รอเชื่อมต่อ Muse', en: 'Muse Setup' },
  'session.entertainment_note': {
    th: 'ข้อมูลอารมณ์ประมวลผลเพื่อสร้างเรื่องราวการ์ตูนสร้างสรรค์ — ไม่ใช่การวินิจฉัยทางการแพทย์',
    en: 'Subconscious emotion data is processed for creative comic story generation — not medical diagnosis.',
  },
  'session.state_eyebrow': { th: 'สถานะเซสชัน', en: 'Session State' },
  'session.timeout_title': {
    th: 'หมดเวลาการบันทึก (เกิน 120 วินาที)',
    en: 'Recording Timeout (Exceeded 120s)',
  },
  'session.timeout_desc': {
    th: 'ไม่สามารถสะสมสัญญาณคลื่นสะอาดครบ 30 วินาทีภายในเวลา 120 วินาที กรุณาตรวจสอบสายคาด Muse 2 ให้เซนเซอร์แนบสนิท แล้วกด "ลองบันทึกใหม่"',
    en: 'Could not accumulate 30 clean seconds within the 120s limit. Please ensure your Muse 2 headband is firmly seated and click "Retry Recording".',
  },
  'session.timeout_tip': {
    th: 'คำแนะนำ: นั่งนิ่งๆ ผ่อนคลายกล้ามเนื้อใบหน้าและขากรรไกร เพื่อให้คลื่นสมองนิ่งสะอาดต่อเนื่อง',
    en: 'Tip: Sit comfortably, relax facial and jaw muscles to maintain steady clean brainwaves.',
  },
  'session.restart_entire_session': {
    th: 'เริ่มใหม่ทั้งหมด',
    en: 'Restart Entire Session',
  },
  'session.failed_title': {
    th: 'การบันทึกข้อมูลขัดข้อง',
    en: 'Session Failed',
  },
  'session.disconnected_title': {
    th: 'อุปกรณ์หลุดการเชื่อมต่อ',
    en: 'Device Disconnected',
  },
  'session.waiting_status': {
    th: 'กำลังรอการอัปเดตสถานะจากระบบ...',
    en: 'Waiting for status update from backend...',
  },
  'session.restart_session': { th: 'เริ่มเซสชันใหม่', en: 'Restart Session' },

  // Dataset Collection Runner
  'runner.back': {
    th: 'ระบบรวบรวมข้อมูลคลื่นสมอง',
    en: 'EEG Dataset Collection',
  },
  'runner.eyebrow': {
    th: 'พื้นที่รวบรวมข้อมูลระดับผู้ดูแลระบบ',
    en: 'Admin Collection Workspace',
  },
  'runner.title': {
    th: 'การตั้งค่าสายคาดคลื่นสมองสำหรับการทดลอง',
    en: 'Creative Headset Setup',
  },
  'runner.live_connected': {
    th: 'เชื่อมต่อสถานะเรียบร้อย',
    en: 'Live state connected',
  },
  'runner.persisted_state': {
    th: 'ใช้งานสถานะปัจจุบัน',
    en: 'Using persisted runner state',
  },
  'runner.signal_quality': {
    th: 'คุณภาพสัญญาณ: หน้าต่างเวลาคลื่นสมอง',
    en: 'Signal quality: derived EEG window',
  },
  'runner.progress': { th: 'ความคืบหน้าการทดลอง', en: 'Experiment Progress' },
  'runner.schedule_not_prepared': {
    th: 'ยังไม่ได้เตรียม Schedule',
    en: 'Schedule not prepared',
  },
  'runner.scan_select_muse': {
    th: 'ค้นหาและเลือกอุปกรณ์ Muse 2',
    en: 'Scan & Select Muse 2',
  },
  'runner.scan_desc': {
    th: 'ค้นหา Muse 2 ใกล้เครื่องคอมพิวเตอร์ แล้วเชื่อมต่ออุปกรณ์ที่พบสำหรับ Session นี้',
    en: 'Scan for Muse 2 near this computer and connect the detected headset for this session.',
  },
  'runner.prepare_schedule_btn': {
    th: 'เตรียม Schedule 12 Trial',
    en: 'Prepare 12-Trial Schedule',
  },
  'runner.admin_contact_confirm': {
    th: 'การยืนยันการสัมผัสโดย Admin',
    en: 'Admin Contact Confirmation',
  },
  'runner.confirm_all_contacts': {
    th: 'ยืนยันสัมผัสผิวครบ 4 จุด',
    en: 'Confirm all 4 contacts',
  },
  'runner.admin_contact_desc': {
    th: 'เป็นการยืนยันว่าเซนเซอร์แตะผิวเท่านั้น ไม่ใช่ค่าคุณภาพสัญญาณแบบ live',
    en: 'Confirms physical skin contact only, not live signal quality.',
  },
  'runner.start_baseline_open': {
    th: 'เริ่ม Baseline ลืมตา',
    en: 'Start Eyes Open Baseline',
  },
  'runner.start_baseline_closed': {
    th: 'เริ่ม Baseline หลับตา',
    en: 'Start Eyes Closed Baseline',
  },
  'runner.clean_gate_hint': {
    th: 'Backend จะตรวจ clean-signal gate จริงระหว่าง Baseline',
    en: 'Backend verifies clean-signal gate during Baseline.',
  },
  'runner.open_before_closed_hint': {
    th: 'Baseline ลืมตาต้องมาก่อน Baseline หลับตาเสมอ',
    en: 'Eyes-open baseline must always precede eyes-closed baseline.',
  },

  // Sensor Fitting Component
  'sensor.fitting_status': { th: 'สถานะการสวมใส่', en: 'Fitting Status' },
  'sensor.your_muse': { th: 'Muse 2 ของคุณ', en: 'Your Muse 2 Headset' },
  'sensor.fit_instruction': {
    th: 'ตรวจให้เซนเซอร์ทั้ง 4 จุดแนบสนิทก่อนเริ่มบันทึก',
    en: 'Ensure all 4 sensors make solid skin contact before recording',
  },
  'sensor.waiting_signal': { th: 'กำลังรอสัญญาณ', en: 'Waiting for signal' },
  'sensor.adjust_guidance': {
    th: 'ขยับสายคาดตามตำแหน่งด้านล่าง',
    en: 'Adjust headband placement according to diagram below',
  },
  'sensor.tp9_label': { th: 'หลังหูซ้าย', en: 'Left Ear (TP9)' },
  'sensor.af7_label': { th: 'หน้าผากซ้าย', en: 'Left Forehead (AF7)' },
  'sensor.af8_label': { th: 'หน้าผากขวา', en: 'Right Forehead (AF8)' },
  'sensor.tp10_label': { th: 'หลังหูขวา', en: 'Right Ear (TP10)' },
  'sensor.waiting': { th: 'รอสัญญาณ', en: 'Waiting for signal' },
  'sensor.good': { th: 'สัญญาณดี', en: 'Good signal' },
  'sensor.poor': { th: 'สัญญาณอ่อน', en: 'Poor signal' },
};

@Injectable({
  providedIn: 'root',
})
export class LanguageService {
  readonly currentLang = signal<Language>(
    (localStorage.getItem('app_lang') as Language) || 'th',
  );

  setLanguage(lang: Language): void {
    this.currentLang.set(lang);
    localStorage.setItem('app_lang', lang);
  }

  toggleLanguage(): void {
    const next = this.currentLang() === 'th' ? 'en' : 'th';
    this.setLanguage(next);
  }

  translate(key: string): string {
    const lang = this.currentLang(); // Read signal for reactivity
    const entry = TRANSLATIONS[key];
    if (!entry) return key;
    return entry[lang] || entry['th'] || key;
  }

  t(key: string): string {
    return this.translate(key);
  }

  translateError(err: unknown): string {
    return toThaiError(err, this.currentLang());
  }
}

export function toThaiError(err: unknown, preferredLang?: Language): string {
  if (!err) return '';
  let msg = '';
  if (typeof err === 'string') {
    msg = err;
  } else if (err instanceof Error) {
    msg = err.message;
  } else if (typeof err === 'object' && err !== null) {
    const obj = err as {
      error?: unknown;
      message?: string;
      statusText?: string;
    };
    if (typeof obj.error === 'string') {
      msg = obj.error;
    } else if (Array.isArray(obj.error)) {
      // FastAPI/Pydantic returns validation errors as an array. Extract the
      // human-readable `msg` instead of falling back to the misleading HTTP
      // status text (for example, "Failed to fetch").
      msg = obj.error
        .map((item: unknown) => {
          if (typeof item === 'string') return item;
          if (!item || typeof item !== 'object') return '';
          const detail = item as { msg?: unknown; detail?: unknown };
          if (typeof detail.msg === 'string') return detail.msg;
          if (typeof detail.detail === 'string') return detail.detail;
          return '';
        })
        .filter(Boolean)
        .join('; ');
    } else if (obj.error && typeof obj.error === 'object' && 'detail' in obj.error) {
      const detail = (obj.error as { detail?: unknown }).detail;
      if (typeof detail === 'string') {
        msg = detail;
      } else if (Array.isArray(detail)) {
        msg = detail
          .map((item: unknown) => {
            if (typeof item === 'string') return item;
            if (!item || typeof item !== 'object') return '';
            const validation = item as { msg?: unknown; detail?: unknown };
            if (typeof validation.msg === 'string') return validation.msg;
            if (typeof validation.detail === 'string') return validation.detail;
            return '';
          })
          .filter(Boolean)
          .join('; ');
      }
    } else if (obj.message) {
      msg = obj.message;
    } else if (obj.statusText) {
      msg = obj.statusText;
    }
  }

  msg = (msg || '').trim();
  const currentLang =
    preferredLang ??
    ((typeof localStorage !== 'undefined'
      ? (localStorage.getItem('app_lang') as Language)
      : 'th') ||
      'th');

  if (!msg) {
    return currentLang === 'en'
      ? 'An unexpected error occurred.'
      : 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ';
  }

  const lower = msg.toLowerCase();

  if (currentLang === 'en') {
    if (lower.includes('invalid email or password'))
      return 'Invalid email or password. Please try again.';
    if (lower.includes('email already registered'))
      return 'This email is already registered. Please use another email.';
    if (lower.includes('password must be at least 8') || lower.includes('at least 8 characters'))
      return 'Password must be at least 8 characters.';
    if (lower.includes('username must be at least 3') || lower.includes('at least 3 characters'))
      return 'Username must be at least 3 characters.';
    if (lower.includes('invalid email format'))
      return 'Please enter a valid email address.';
    if (lower.includes('all fields are required'))
      return 'Please complete all fields.';
    if (lower.includes('email is required'))
      return 'Email is required.';
    if (lower.includes('password is required'))
      return 'Password is required.';
    if (lower.includes('username is required'))
      return 'Username is required.';
    if (
      lower.includes('invalid or expired token') ||
      lower.includes('token expired')
    )
      return 'Session expired or invalid. Please log in again.';
    if (lower.includes('not authenticated'))
      return 'Please log in before continuing.';
    if (lower.includes('admin access required'))
      return 'Admin privileges required.';
    if (lower.includes('user access required'))
      return 'User privileges required.';
    if (lower.includes('user not found or inactive'))
      return 'User not found or account is deactivated.';
    if (
      lower.includes('session not found') ||
      lower.includes('active session not found')
    )
      return 'Session not found in the system.';
    if (lower.includes('collection session not found'))
      return 'EEG collection session not found.';
    if (lower.includes('collection session is terminal'))
      return 'This collection session is already completed or closed.';
    if (lower.includes('trial not found'))
      return 'Trial not found for this session.';
    if (lower.includes('trial is not next in schedule'))
      return 'Trial does not match the next scheduled order.';
    if (lower.includes('stimulus media not found'))
      return 'Stimulus video file not found on the server.';
    if (
      lower.includes('stimulus media verification failed') ||
      lower.includes('checksum mismatch')
    )
      return 'Media verification failed: SHA-256 checksum mismatch.';
    if (lower.includes('stimulus media is not a video'))
      return 'Stimulus file is not a valid video.';
    if (lower.includes('stimulus playback failed'))
      return 'Stimulus playback failed. Collection was interrupted for recovery.';
    if (lower.includes('stimulus content duration'))
      return 'Video duration must be between 45 and 60 seconds.';
    if (
      lower.includes('all four live sensors good') ||
      lower.includes('require_live_sensor_ready')
    )
      return 'All four Muse sensors must maintain solid contact before starting.';
    if (
      lower.includes('rest requires at least') ||
      lower.includes('rest not ready')
    )
      return 'Rest fixation requires at least 10 seconds before starting.';
    if (lower.includes('post-rating rest requires at least'))
      return 'Post-rating rest requires at least 10 seconds before next trial.';
    if (lower.includes('muse scan not found'))
      return 'Muse scan result not found.';
    if (
      lower.includes('muse disconnected') ||
      lower.includes('muse connection could not be established')
    )
      return 'Muse headset disconnected.';
    if (lower.includes('a live muse connection is required'))
      return 'A live Muse connection is required before recording.';
    if (lower.includes('baseline requires exactly 12 persisted schedule rows'))
      return 'Exactly 12 scheduled trials are required before starting baseline.';
    if (lower.includes('baseline requires participant consent'))
      return 'Participant consent is required before starting baseline.';
    if (lower.includes('capture requires all four live sensors good'))
      return 'All 4 sensors must provide a steady 256 Hz signal before recording.';
    if (
      lower.includes(
        'eyes-closed baseline requires completed eyes-open baseline',
      )
    )
      return 'Eyes-open baseline must be completed before eyes-closed baseline.';
    if (lower.includes('user cancelled') || lower.includes('user canceled'))
      return 'Bluetooth device selection was cancelled.';
    if (lower.includes('bluetooth') && lower.includes('not available'))
      return 'Bluetooth receiver not found or disabled on this computer.';
    if (
      lower.includes('gatt server is disconnected') ||
      lower.includes('device is disconnected')
    )
      return 'Bluetooth connection to Muse was disconnected. Please reconnect.';
    if (
      lower.includes('queuepool limit') ||
      lower.includes('connection timed out')
    )
      return 'Database connection timed out. Please try again.';
    if (
      lower.includes('networkerror') ||
      lower.includes('failed to fetch') ||
      lower.includes('http failure response')
    )
      return 'Cannot connect to backend server. Please verify backend is running.';
    if (
      lower.includes('not in ready state') ||
      lower.includes('not in emotion_confirmation state')
    )
      return 'Invalid session state for this action.';
    if (lower.includes('request failed') || lower.includes('an error occurred'))
      return 'Operation failed. Please try again.';
    return msg;
  }

  // Pure Thai translations
  if (lower.includes('invalid email or password'))
    return 'อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง';
  if (lower.includes('email already registered'))
    return 'อีเมลนี้ถูกลงทะเบียนในระบบแล้ว กรุณาใช้อีเมลอื่น';
  if (lower.includes('password must be at least 8') || lower.includes('at least 8 characters'))
    return 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร';
  if (lower.includes('username must be at least 3') || lower.includes('at least 3 characters'))
    return 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร';
  if (lower.includes('invalid email format'))
    return 'กรุณากรอกอีเมลให้ถูกต้อง';
  if (lower.includes('all fields are required'))
    return 'กรุณากรอกข้อมูลให้ครบทุกช่อง';
  if (lower.includes('email is required'))
    return 'กรุณากรอกอีเมล';
  if (lower.includes('password is required'))
    return 'กรุณากรอกรหัสผ่าน';
  if (lower.includes('username is required'))
    return 'กรุณากรอกชื่อผู้ใช้';
  if (
    lower.includes('invalid or expired token') ||
    lower.includes('token expired')
  )
    return 'เซสชันหมดอายุหรือไม่ถูกต้อง กรุณาเข้าสู่ระบบใหม่อีกครั้ง';
  if (lower.includes('not authenticated'))
    return 'ยังไม่ได้เข้าสู่ระบบ กรุณาเข้าสู่ระบบก่อนใช้งาน';
  if (lower.includes('admin access required'))
    return 'ต้องใช้สิทธิ์ผู้ดูแลระบบในการเข้าถึง';
  if (lower.includes('user access required'))
    return 'ต้องใช้สิทธิ์ผู้ใช้งานทั่วไปในการเข้าถึง';
  if (lower.includes('user not found or inactive'))
    return 'ไม่พบข้อมูลผู้ใช้ หรือบัญชีถูกระงับการใช้งาน';
  if (
    lower.includes('session not found') ||
    lower.includes('active session not found')
  )
    return 'ไม่พบเซสชันการทดสอบในระบบ';
  if (lower.includes('collection session not found'))
    return 'ไม่พบเซสชันการเก็บข้อมูลคลื่นสมอง';
  if (lower.includes('collection session is terminal'))
    return 'เซสชันการเก็บข้อมูลนี้เสร็จสิ้นหรือปิดไปแล้ว ไม่สามารถดำเนินการต่อได้';
  if (lower.includes('trial not found'))
    return 'ไม่พบข้อมูลรอบทดสอบสำหรับเซสชันนี้';
  if (lower.includes('trial is not next in schedule'))
    return 'รอบทดสอบนี้ไม่ตรงกับลำดับถัดไปในตาราง';
  if (lower.includes('stimulus media not found'))
    return 'ไม่พบไฟล์วิดีโอสื่อกระตุ้นในโฟลเดอร์ระบบ';
  if (
    lower.includes('stimulus media verification failed') ||
    lower.includes('checksum mismatch')
  )
    return 'ตรวจสอบไฟล์วิดีโอล้มเหลว: ค่ารหัสตรวจสอบไม่ตรงกับที่บันทึกไว้ในระบบ';
  if (lower.includes('stimulus media is not a video'))
    return 'ไฟล์สื่อกระตุ้นไม่ใช่วิดีโอที่ถูกต้อง';
  if (lower.includes('stimulus playback failed'))
    return 'การเล่นวิดีโอคลิปล้มเหลว ระบบหยุดชั่วคราวเพื่อกู้คืนการทำงาน';
  if (lower.includes('stimulus content duration'))
    return 'ความยาวคลิปต้องอยู่ระหว่าง 45 ถึง 60 วินาทีตามข้อกำหนดการทดลอง';
  if (
    lower.includes('all four live sensors good') ||
    lower.includes('require_live_sensor_ready')
  )
    return 'สัญญาณ Muse ต้องแตะผิวดีทั้ง 4 จุดก่อนเริ่มคลิป';
  if (
    lower.includes('rest requires at least') ||
    lower.includes('rest not ready')
  )
    return 'ต้องพักสายตาให้นิ่งอย่างน้อย 10 วินาทีก่อนเริ่มคลิป';
  if (lower.includes('post-rating rest requires at least'))
    return 'ต้องพักสายตาอย่างน้อย 10 วินาทีหลังประเมินเสร็จก่อนเริ่มรอบถัดไป';
  if (lower.includes('muse scan not found'))
    return 'ไม่พบข้อมูลการค้นหาอุปกรณ์ Muse';
  if (
    lower.includes('muse disconnected') ||
    lower.includes('muse connection could not be established')
  )
    return 'อุปกรณ์ Muse หลุดการเชื่อมต่อ';
  if (lower.includes('a live muse connection is required'))
    return 'ต้องเชื่อมต่ออุปกรณ์ Muse ก่อนเริ่มบันทึกข้อมูล';
  if (lower.includes('baseline requires exactly 12 persisted schedule rows'))
    return 'ต้องมีตารางรอบทดลองครบ 12 รอบก่อนเริ่ม Baseline';
  if (lower.includes('baseline requires participant consent'))
    return 'ต้องได้รับการยืนยันความยินยอมจากผู้เข้าร่วมทดลองก่อนเริ่ม Baseline';
  if (lower.includes('capture requires all four live sensors good'))
    return 'ต้องการสัญญาณเซนเซอร์ทั้ง 4 จุดที่ดีและคงที่ 256 Hz ก่อนเริ่มบันทึก';
  if (
    lower.includes('eyes-closed baseline requires completed eyes-open baseline')
  )
    return 'ต้องผ่าน Baseline ลืมตาก่อนเริ่ม Baseline หลับตา';
  if (lower.includes('user cancelled') || lower.includes('user canceled'))
    return 'ยกเลิกการเลือกอุปกรณ์บลูทูธ';
  if (lower.includes('bluetooth') && lower.includes('not available'))
    return 'ไม่พบตัวรับสัญญาณบลูทูธ หรือไม่ได้เปิดใช้งานบลูทูธในคอมพิวเตอร์';
  if (
    lower.includes('gatt server is disconnected') ||
    lower.includes('device is disconnected')
  )
    return 'การเชื่อมต่อบลูทูธกับ Muse หลุดหาย กรุณาเชื่อมต่อใหม่';
  if (
    lower.includes('queuepool limit') ||
    lower.includes('connection timed out')
  )
    return 'การเชื่อมต่อฐานข้อมูลล่าช้าหรือหมดเวลา กรุณาลองใหม่อีกครั้ง';
  if (
    lower.includes('networkerror') ||
    lower.includes('failed to fetch') ||
    lower.includes('http failure response')
  )
    return 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์หลักได้ กรุณาตรวจสอบว่าระบบกำลังทำงาน';
  if (
    lower.includes('not in ready state') ||
    lower.includes('not in emotion_confirmation state')
  )
    return 'สถานะของเซสชันไม่ถูกต้องสำหรับการดำเนินการนี้';
  if (lower.includes('request failed') || lower.includes('an error occurred'))
    return 'เกิดข้อผิดพลาดในการดำเนินการ กรุณาลองใหม่อีกครั้ง';

  // If already in Thai, return as is
  if (/[\u0E00-\u0E7F]/.test(msg)) return msg;

  return `เกิดข้อผิดพลาด: ${msg}`;
}
