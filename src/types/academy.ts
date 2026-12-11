export type PageRoute =
  | 'index'
  | 'login'
  | 'signup'
  | 'dashboard'
  | 'classes'
  | 'courses'
  | 'notes'
  | 'live'
  | 'test'
  | 'quiz'
  | 'result'
  | 'progress'
  | 'homework'
  | 'notice'
  | 'search'
  | 'profile'
  | 'admin'
  | 'teacher'
  | 'subscription'
  | 'notifications'
  | 'support';

export type UserRole = 'student' | 'teacher' | 'admin';

export type LanguageMode = 'hi' | 'en';

export interface AuthSession {
  isLoggedIn: boolean;
  method: 'google' | 'account' | 'guest';
  role: UserRole;
  name: string;
  email: string;
  phone?: string;
  photoUrl?: string;
  uid?: string;
  loggedInAt?: string;
}

export interface Course {
  id: string;
  titleHi: string;
  titleEn: string;
  subtitleHi: string;
  subtitleEn: string;
  examCategory: string;
  instructor: string;
  duration: string;
  lecturesCount: number;
  testsCount: number;
  feeInr: number;
  originalFeeInr: number;
  enrolled: boolean;
  startDate: string;
  medium: string;
  accentColor: string;
  syllabusHighlights: string[];
}

export interface RecordedClass {
  id: string;
  titleHi: string;
  titleEn: string;
  courseCategory: string;
  subject: string;
  instructor: string;
  durationLabel: string;
  durationMins: number;
  uploadDate: string;
  watchedPercent: number;
  bookmarked: boolean;
  summaryPoints: string[];
  videoUrl?: string;
  videoFileName?: string;
  thumbnailUrl?: string;
  description?: string;
}

export interface StudyNote {
  id: string;
  titleHi: string;
  titleEn: string;
  subject: string;
  noteType: 'Notes' | 'PDF' | 'PYQ';
  examCategory: string;
  pages: number;
  sizeMb: string;
  updatedAt: string;
  author: string;
  previewText: string;
  fileUrl?: string;
  fileName?: string;
}

export interface LiveSession {
  id: string;
  titleHi: string;
  titleEn: string;
  instructor: string;
  subject: string;
  examCategory: string;
  timeSlot: string;
  dateLabel: string;
  status: 'live' | 'upcoming' | 'completed';
  viewersCount?: number;
  reminderSet: boolean;
  streamUrl?: string;
}

export interface McqQuestion {
  id: string;
  questionHi: string;
  questionEn: string;
  options: { hi: string; en: string }[];
  correctIndex: number;
  explanationHi: string;
  explanationEn: string;
  subject: string;
  examCategory?: string;
  quizDate?: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
}

export interface TestSeries {
  id: string;
  titleHi: string;
  titleEn: string;
  subtitleHi: string;
  subtitleEn: string;
  testType: 'Chapter Wise Test' | 'Subject Test' | 'Full Length Test' | 'Previous Year Test' | 'Mock Test';
  examCategory: string;
  durationMins: number;
  totalMarks: number;
  negativeMarking: string;
  questions: McqQuestion[];
}

export interface ExamResult {
  id: string;
  testId: string;
  testTitle: string;
  date: string;
  score: number;
  totalMarks: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  rank: number;
  totalParticipants: number;
  accuracyPercent: number;
  subjectBreakdown: { subject: string; correct: number; total: number }[];
}

export interface OfflineSubjectMark {
  subject: string;
  objectiveMarks: number;
  subjectiveMarks: number;
  maxObjective?: number;
  maxSubjective?: number;
}

export interface OfflineExamResult {
  id: string;
  studentName?: string;
  rollNumber?: string;
  fatherName?: string;
  division?: string;
  subjectMarks?: OfflineSubjectMark[];
  answerPaperUrl?: string;
  answerPaperFileName?: string;
  answerPaperType?: 'image' | 'pdf';
  titleHi: string;
  titleEn: string;
  examCategory: string;
  examDate: string;
  batchOrCenter?: string;
  description?: string;
  pdfUrl?: string;
  pdfFileName?: string;
  photoUrl?: string;
  photoFileName?: string;
  uploadedBy?: string;
  uploadedAt: string;
}

export interface HomeworkItem {
  id: string;
  itemType: 'Homework' | 'Assignment';
  titleHi: string;
  titleEn: string;
  subject: string;
  instructor: string;
  dueDate: string;
  status: 'pending' | 'submitted' | 'graded';
  submissionText?: string;
  attachedFileName?: string;
  gradeNote?: string;
  marks?: string;
}

export interface NoticeItem {
  id: string;
  titleHi: string;
  titleEn: string;
  category: 'Exam Alert' | 'Batch Schedule' | 'Scholarship' | 'Holiday';
  date: string;
  pinned: boolean;
  bodyHi: string;
  bodyEn: string;
}

export interface NotificationItem {
  id: string;
  titleHi: string;
  titleEn: string;
  timeAgo: string;
  category: 'Class' | 'Test' | 'Fee' | 'Notice';
  read: boolean;
  targetRoute: PageRoute;
}

export interface StudentProfile {
  name: string;
  rollNumber: string;
  email: string;
  phone: string;
  city: string;
  targetExam: string;
  batchName: string;
  joinedDate: string;
  streakDays: number;
  weeklyHours: number;
  overallProgress: number;
  photoUrl?: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  message: string;
  createdAt: string;
  status: 'Open' | 'Resolved';
}

export interface ManagedUser {
  id: string;
  rollNumber: string;
  name: string;
  role: 'Student' | 'Teacher';
  batch: string;
  feeStatus: 'Paid' | 'Pending';
  active: boolean;
}

export interface LoginUserRecord {
  id: string;
  uid?: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  loginMethod: 'google' | 'account' | 'whatsapp';
  photoUrl?: string;
  batch?: string;
  rollNumber?: string;
  status: 'active' | 'blocked';
  blockedReason?: string;
  firstLoginAt: string;
  lastLoginAt: string;
  loginCount: number;
  deviceHint?: string;
}

export interface AppConfig {
  brandName: string;
  brandSubtitle: string;
  heroHeadline: string;
  heroSubtitleHi: string;
  heroSubtitleEn: string;
  helplinePhone: string;
  whatsappNumber: string;
  supportEmail: string;
  premiumPlanPrice: number;
  upiId?: string;
  homeTopBannerMode?: 'course' | 'result';
  categories: string[];
}

export interface PaymentRecord {
  id: string;
  transactionId: string;
  receiptNo: string;
  studentName: string;
  rollNumber: string;
  studentPhone?: string;
  courseId: string;
  courseTitle: string;
  examCategory: string;
  amountInr: number;
  paymentMethod: 'UPI' | 'Card' | 'Netbanking' | 'Cash / Offline';
  paymentAccountHint?: string;
  paidAt: string;
  status: 'Paid' | 'Pending' | 'Refunded';
  notes?: string;
}

export interface HeroCourseSlide {
  id: string;
  badgeHi: string;
  badgeEn: string;
  titleHi: string;
  titleEn: string;
  subtitleHi: string;
  subtitleEn: string;
  ctaLabelHi: string;
  ctaLabelEn: string;
  targetCourseId: string;
  targetRoute: PageRoute;
  imageUrl: string;
}

export interface TopperPosterSlide {
  id: string;
  rankLabel: string;
  studentName: string;
  marksLabel: string;
  examCategory: string;
  imageUrl: string;
  imageFileName?: string;
  showCaptionOverlay?: boolean;
}
