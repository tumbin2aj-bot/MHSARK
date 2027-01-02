export type Language = 'bn' | 'en';

export type UserRole = 'admin' | 'ict' | 'office' | 'teacher' | 'student' | 'guardian';

export type NoticeCategory = 'exam' | 'admission' | 'holiday' | 'academic' | 'general';

export type LegalDocId = 'privacy' | 'terms' | 'cookies' | 'disclaimer' | 'rti';

export interface Notice {
  id: string;
  memoNo: string;
  titleBn: string;
  titleEn: string;
  category: NoticeCategory;
  date: string;
  summaryBn: string;
  summaryEn: string;
  bodyBn: string;
  bodyEn: string;
  isNew?: boolean;
  isPinned?: boolean;
  issuedBy: string;
}

export interface Teacher {
  id: string;
  serialNo?: string;
  nameBn: string;
  nameEn: string;
  roleBn: string;
  roleEn: string;
  subjectBn: string;
  subjectEn: string;
  indexNo?: string;
  joiningDate?: string;
  qualification: string;
  department: 'administration' | 'science' | 'humanities' | 'business' | 'general' | 'staff';
  joinYear: number;
  phone: string;
  email: string;
  photo?: string;
}

export interface CommitteeMember {
  id: string;
  nameBn: string;
  nameEn: string;
  positionBn: string;
  positionEn: string;
  term: string;
  phone?: string;
  photo?: string;
}

export interface SchoolEvent {
  id: string;
  titleBn: string;
  titleEn: string;
  date: string;
  time: string;
  venueBn: string;
  venueEn: string;
  category: 'sports' | 'science' | 'cultural' | 'national' | 'academic';
  status: 'upcoming' | 'past';
  descriptionBn: string;
  descriptionEn: string;
  createdBy?: string;
  image?: string;
}

export interface GalleryItem {
  id: string;
  titleBn: string;
  titleEn: string;
  category: 'campus' | 'academic' | 'sports' | 'cultural';
  date: string;
  image: string;
  captionBn: string;
  captionEn: string;
  isRepresentative?: boolean;
}

export interface DownloadItem {
  id: string;
  titleBn: string;
  titleEn: string;
  category: 'form' | 'routine' | 'syllabus' | 'policy';
  updatedAt: string;
  sizeLabel: string;
  descriptionBn: string;
  descriptionEn: string;
  documentBodyBn: string;
  documentBodyEn: string;
}

export interface SubjectMark {
  code: string;
  nameBn: string;
  nameEn: string;
  written: number;
  mcq: number;
  practical: number;
  total: number;
}

export interface StudentResult {
  id: string;
  studentNameBn: string;
  studentNameEn: string;
  fatherNameBn: string;
  motherNameBn: string;
  classLevel: '6' | '7' | '8' | '9' | '10';
  section: 'ক' | 'খ';
  group?: 'science' | 'humanities' | 'business';
  roll: string;
  regNo: string;
  examName: 'annual' | 'half-yearly' | 'pre-test' | 'test';
  year: string;
  subjects: SubjectMark[];
}

export interface StudentRosterItem {
  id: string;
  nameBn: string;
  nameEn: string;
  roll: string;
  admissionNo: string;
  classLevel: '6' | '7' | '8' | '9' | '10';
  section: 'ক' | 'খ';
  phone: string;
  isAppUser: boolean;
}

export interface AdmissionApplication {
  id: string;
  trackingId: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'waitlist' | 'rejected';
  studentNameBn: string;
  studentNameEn: string;
  fatherName: string;
  motherName: string;
  dob: string;
  birthRegNo: string;
  gender: 'male' | 'female';
  religion: string;
  applyingClass: '6' | '7' | '8' | '9';
  preferredSection?: 'ক' | 'খ';
  group?: 'science' | 'humanities' | 'business';
  previousSchool: string;
  guardianPhone: string;
  address: string;
  remarks?: string;
}

export interface ContactSubmission {
  id: string;
  type: 'contact' | 'rti' | 'complaint' | 'certificate' | 'subscriber';
  submittedAt: string;
  name: string;
  phone: string;
  email?: string;
  subject: string;
  message: string;
  status: 'unread' | 'resolved';
}

export interface McqExam {
  id: string;
  titleBn: string;
  titleEn: string;
  subjectBn: string;
  classLevel: string;
  answerKey: ('A' | 'B' | 'C' | 'D')[];
  createdAt: string;
}

export interface AttendanceRecord {
  date: string;
  classLevel: string;
  section?: 'ক' | 'খ';
  mode?: 'day' | 'subject';
  subjectName?: string;
  presentRolls: string[];
  absentRolls: string[];
  markedBy: string;
}

export interface VisitorLog {
  id: string;
  visitorCode: string;
  visitorName: string;
  purpose: string;
  mobile: string;
  meetingWith: string;
  visitorCount: number;
  date: string;
  checkInTime: string;
  checkOutTime?: string;
  remarks?: string;
}

export interface GeoFenceLog {
  id: string;
  date: string;
  time: string;
  action: 'Clock In' | 'Clock Out';
  locationLabel: string;
  coords: string;
  withinFence: boolean;
  actor: string;
}

export interface HomeworkItem {
  id: string;
  classLevel: '6' | '7' | '8' | '9' | '10';
  section: 'ক' | 'খ';
  subjectBn: string;
  subjectEn: string;
  titleBn: string;
  titleEn: string;
  detailsBn?: string;
  detailsEn?: string;
  dueDate: string;
  teacherBn: string;
}

export type PaymentMethod = 'cash' | 'bkash' | 'nagad' | 'rocket' | 'bank';

export interface FeeRecord {
  id: string;
  roll: string;
  classLevel: string;
  section?: 'ক' | 'খ';
  studentNameBn?: string;
  studentNameEn?: string;
  guardianPhone?: string;
  monthBn: string;
  monthEn: string;
  selectedMonths?: string[];
  monthlyRate?: number;
  monthlyFeeTotal?: number;
  examFee1Enabled?: boolean;
  examFee1LabelBn?: string;
  examFee1LabelEn?: string;
  examFee1Amount?: number;
  examFee2Enabled?: boolean;
  examFee2LabelBn?: string;
  examFee2LabelEn?: string;
  examFee2Amount?: number;
  previousDueIncluded?: number;
  discount?: number;
  amount: number;
  paidAmount?: number;
  dueAmount?: number;
  status: 'paid' | 'partial' | 'due';
  paymentMethod?: PaymentMethod;
  transactionRef?: string;
  remarks?: string;
  paidDate?: string;
  paidTime?: string;
  receiptNo?: string;
  collectedBy?: string;
  dueCleared?: boolean;
  clearedByReceiptNo?: string;
}

export interface PortalAccountRequest {
  id: string;
  name: string;
  role: 'student' | 'guardian';
  classLevel: string;
  roll: string;
  phone: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
}

export interface PortalUser {
  id: string;
  username: string;
  role: UserRole;
  nameBn: string;
  nameEn: string;
  subtitleBn: string;
  subtitleEn: string;
  classLevel?: string;
  section?: 'ক' | 'খ';
  roll?: string;
}

export interface SchoolSettings {
  officeHoursBn: string;
  officeHoursEn: string;
  admissionOpen: boolean;
  admissionSession: string;
  admissionDeadline: string;
  headTeacherNameBn: string;
  headTeacherNameEn: string;
  headTeacherMessageBn: string;
  headTeacherMessageEn: string;
  maintenanceMode: boolean;
}

export interface PrintableDocument {
  title: string;
  subtitle?: string;
  memoNo?: string;
  date?: string;
  body: string;
  filename: string;
}

export interface SchoolDatabase {
  notices: Notice[];
  teachers: Teacher[];
  committee: CommitteeMember[];
  events: SchoolEvent[];
  gallery: GalleryItem[];
  downloads: DownloadItem[];
  results: StudentResult[];
  roster: StudentRosterItem[];
  admissions: AdmissionApplication[];
  submissions: ContactSubmission[];
  mcqExams: McqExam[];
  attendance: AttendanceRecord[];
  visitors: VisitorLog[];
  geoLogs: GeoFenceLog[];
  homework: HomeworkItem[];
  fees: FeeRecord[];
  accountRequests: PortalAccountRequest[];
  auditLogs: AuditLogEntry[];
  settings: SchoolSettings;
}
