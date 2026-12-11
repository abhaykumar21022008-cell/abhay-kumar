import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Award,
  Bell,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  Eye,
  EyeOff,
  FileText,
  HelpCircle,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Pencil,
  PlusCircle,
  Radio,
  Receipt,
  RotateCcw,
  Save,
  Settings,
  ShieldAlert,
  Sparkles,
  Tags,
  Trash2,
  Upload,
  UserCheck,
  Users,
  Video,
  X,
} from 'lucide-react';
import { AdminAiQuizStudio } from '../components/AdminAiQuizStudio';
import { AdminBoardResultManager } from '../components/AdminBoardResultManager';
import { AdminLoginUsersManager } from '../components/AdminLoginUsersManager';
import { AdminTopperPosterManager } from '../components/AdminTopperPosterManager';
import { GyanDharaLogo } from '../components/GyanDharaLogo';
import { PaymentReceiptModal } from '../components/PaymentReceiptModal';
import { ASSETS } from '../data/academyData';
import {
  AppConfig,
  Course,
  ExamResult,
  HeroCourseSlide,
  HomeworkItem,
  LanguageMode,
  LiveSession,
  LoginUserRecord,
  ManagedUser,
  McqQuestion,
  NoticeItem,
  NotificationItem,
  OfflineExamResult,
  PageRoute,
  PaymentRecord,
  RecordedClass,
  StudentProfile,
  StudyNote,
  SupportTicket,
  TestSeries,
  TopperPosterSlide,
} from '../types/academy';
import { readPickedResultFile, readPickedVideoFile } from '../utils/offlineResultFile';

export interface AdminPageProps {
  lang: LanguageMode;
  isUnlocked: boolean;
  onUnlock: () => void;
  onLockAndExit: () => void;
  appConfig: AppConfig;
  onUpdateAppConfig: (next: AppConfig) => void;
  profile: StudentProfile;
  onUpdateProfile: (next: StudentProfile) => void;
  managedUsers: ManagedUser[];
  onAddUser: (user: ManagedUser) => void;
  onUpdateUser: (user: ManagedUser) => void;
  onToggleUserFee: (id: string) => void;
  onToggleUserActive: (id: string) => void;
  onDeleteUser: (id: string) => void;
  loginUsers?: LoginUserRecord[];
  primaryAdminEmail?: string;
  onToggleBlockLoginUser?: (user: LoginUserRecord, reason?: string) => Promise<void> | void;
  onDeleteLoginUser?: (user: LoginUserRecord) => Promise<void> | void;
  courses: Course[];
  onAddCourse: (course: Course) => void;
  onUpdateCourse: (course: Course) => void;
  onToggleCourseEnrolled: (id: string) => void;
  onDeleteCourse: (id: string) => void;
  heroSlides: HeroCourseSlide[];
  onAddHeroSlide: (slide: HeroCourseSlide) => void;
  onUpdateHeroSlide: (slide: HeroCourseSlide) => void;
  onDeleteHeroSlide: (id: string) => void;
  onMoveHeroSlide: (id: string, dir: 'up' | 'down') => void;
  onResetHeroSlides: () => void;
  classes: RecordedClass[];
  onAddClass: (cls: RecordedClass) => void;
  onUpdateClass: (cls: RecordedClass) => void;
  onDeleteClass: (id: string) => void;
  liveSessions: LiveSession[];
  onAddLiveSession: (session: LiveSession) => void;
  onUpdateLiveSession: (session: LiveSession) => void;
  onCycleLiveStatus: (id: string) => void;
  onDeleteLiveSession: (id: string) => void;
  notes: StudyNote[];
  onAddNote: (note: StudyNote) => void;
  onUpdateNote: (note: StudyNote) => void;
  onDeleteNote: (id: string) => void;
  tests: TestSeries[];
  onAddTestSeries: (test: TestSeries) => void;
  onUpdateTestSeries: (test: TestSeries) => void;
  onDeleteTestSeries: (id: string) => void;
  quizQuestions: McqQuestion[];
  onAddQuestion: (q: McqQuestion) => void;
  onAddQuestionsBatch?: (items: McqQuestion[]) => Promise<void> | void;
  onUpdateQuestion: (q: McqQuestion) => void;
  onDeleteQuestion: (id: string) => void;
  results: ExamResult[];
  onAddResult: (res: ExamResult) => void;
  onUpdateResult: (res: ExamResult) => void;
  onDeleteResult: (id: string) => void;
  offlineResults: OfflineExamResult[];
  onAddOfflineResult: (res: OfflineExamResult) => void;
  onAddOfflineResultsBatch: (items: OfflineExamResult[]) => void;
  onUpdateOfflineResult: (res: OfflineExamResult) => void;
  onDeleteOfflineResult: (id: string) => void;
  topperPosters: TopperPosterSlide[];
  onAddTopperPoster: (poster: TopperPosterSlide) => void;
  onUpdateTopperPoster: (poster: TopperPosterSlide) => void;
  onDeleteTopperPoster: (id: string) => void;
  onResetTopperPosters: () => void;
  homework: HomeworkItem[];
  onAddHomework: (hw: HomeworkItem) => void;
  onUpdateHomework: (hw: HomeworkItem) => void;
  onDeleteHomework: (id: string) => void;
  notices: NoticeItem[];
  onPublishNotice: (notice: NoticeItem) => void;
  onUpdateNotice: (notice: NoticeItem) => void;
  onToggleNoticePin: (id: string) => void;
  onDeleteNotice: (id: string) => void;
  notifications: NotificationItem[];
  onAddNotification: (notif: NotificationItem) => void;
  onUpdateNotification: (notif: NotificationItem) => void;
  onDeleteNotification: (id: string) => void;
  tickets: SupportTicket[];
  onAddTicket: (ticket: SupportTicket) => void;
  onUpdateTicket: (ticket: SupportTicket) => void;
  onToggleTicketStatus: (id: string) => void;
  onDeleteTicket: (id: string) => void;
  onRenameCategory: (oldName: string, newName: string) => void;
  payments: PaymentRecord[];
  onAddPayment: (rec: PaymentRecord) => void;
  onUpdatePayment: (rec: PaymentRecord) => void;
  onDeletePayment: (id: string) => void;
  onResetAllData: () => void;
  firebaseUserEmail?: string | null;
  firebaseUserUid?: string | null;
  isFirebaseAdmin?: boolean;
  isPrimaryFirebaseAdmin?: boolean;
  cloudSeeded?: boolean;
  cloudSyncWarning?: string;
  unsyncedLocalCount?: number;
  onGoogleAdminSignIn?: () => Promise<void>;
  onGoogleAdminSignOut?: () => Promise<void>;
  onForceSyncToCloud?: () => Promise<void>;
  authorizedCoAdmins?: Array<{ uid: string; email: string; addedBy: string }>;
  onAuthorizeCoAdmin?: (uid: string, email: string) => Promise<void>;
  onRevokeCoAdmin?: (uid: string) => Promise<void>;
}

type AdminSection =
  | 'overview'
  | 'results'
  | 'payments'
  | 'users'
  | 'courses'
  | 'classes'
  | 'notes'
  | 'tests'
  | 'homework'
  | 'notices'
  | 'support'
  | 'security';

const STORAGE_KEY = 'gd_admin_pass_hash_v1';
const DEFAULT_ADMIN_PASS = 'GyanAdmin@2026';
const MASTER_RECOVERY_KEY = 'abhay@2025';

async function hashPassword(plain: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(`gyandhara_salt_2026:${plain}`);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return btoa(`gyandhara_salt_2026:${plain}`);
}

export const AdminPage: React.FC<AdminPageProps> = ({
  lang,
  isUnlocked,
  onUnlock,
  onLockAndExit,
  appConfig,
  onUpdateAppConfig,
  profile,
  onUpdateProfile,
  managedUsers,
  onAddUser,
  onUpdateUser,
  onToggleUserFee,
  onToggleUserActive,
  onDeleteUser,
  loginUsers = [],
  primaryAdminEmail = 'abhaykumar21022008@gmail.com',
  onToggleBlockLoginUser,
  onDeleteLoginUser,
  courses,
  onAddCourse,
  onUpdateCourse,
  onToggleCourseEnrolled,
  onDeleteCourse,
  heroSlides,
  onAddHeroSlide,
  onUpdateHeroSlide,
  onDeleteHeroSlide,
  onMoveHeroSlide,
  onResetHeroSlides,
  classes,
  onAddClass,
  onUpdateClass,
  onDeleteClass,
  liveSessions,
  onAddLiveSession,
  onUpdateLiveSession,
  onCycleLiveStatus,
  onDeleteLiveSession,
  notes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  tests,
  onAddTestSeries,
  onUpdateTestSeries,
  onDeleteTestSeries,
  quizQuestions,
  onAddQuestion,
  onAddQuestionsBatch,
  onUpdateQuestion,
  onDeleteQuestion,
  results,
  onAddResult,
  onUpdateResult,
  onDeleteResult,
  offlineResults,
  onAddOfflineResult,
  onAddOfflineResultsBatch,
  onUpdateOfflineResult,
  onDeleteOfflineResult,
  topperPosters,
  onAddTopperPoster,
  onUpdateTopperPoster,
  onDeleteTopperPoster,
  onResetTopperPosters,
  homework,
  onAddHomework,
  onUpdateHomework,
  onDeleteHomework,
  notices,
  onPublishNotice,
  onUpdateNotice,
  onToggleNoticePin,
  onDeleteNotice,
  notifications,
  onAddNotification,
  onUpdateNotification,
  onDeleteNotification,
  tickets,
  onAddTicket,
  onUpdateTicket,
  onToggleTicketStatus,
  onDeleteTicket,
  onRenameCategory,
  payments,
  onAddPayment,
  onUpdatePayment,
  onDeletePayment,
  onResetAllData,
  firebaseUserEmail,
  firebaseUserUid,
  isFirebaseAdmin = false,
  isPrimaryFirebaseAdmin = false,
  cloudSyncWarning = '',
  unsyncedLocalCount = 0,
  onGoogleAdminSignIn,
  onGoogleAdminSignOut,
  onForceSyncToCloud,
  authorizedCoAdmins = [],
  onAuthorizeCoAdmin,
  onRevokeCoAdmin,
}) => {
  const isHi = lang === 'hi';
  const homeTopBannerMode = appConfig.homeTopBannerMode ?? 'course';
  const categories = appConfig.categories?.length
    ? appConfig.categories
    : ['Class 10', 'Class 9', 'Class 11', 'Class 12', 'NCERT', 'UPSC', 'BPSC', 'SSC', 'Police', 'Other'];
  const defaultCategory = categories[0] || 'Class 10';

  // Gate state
  const [passwordInput, setPasswordInput] = useState('');
  const [showGatePass, setShowGatePass] = useState(false);
  const [gateError, setGateError] = useState('');
  const [gateSuccess, setGateSuccess] = useState('');
  const [gateMode, setGateMode] = useState<'login' | 'reset'>('login');
  const [recoveryInput, setRecoveryInput] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetConfirmPass, setResetConfirmPass] = useState('');
  const [checking, setChecking] = useState(false);

  // Navigation & toast
  const [section, setSection] = useState<AdminSection>('overview');
  const [statusMsg, setStatusMsg] = useState('');
  const [uploadErrorMsg, setUploadErrorMsg] = useState('');
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  // Category manager state
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCat, setEditingCat] = useState<string | null>(null);
  const [editingCatValue, setEditingCatValue] = useState('');

  // 1. Users form + Edit state
  const [userName, setUserName] = useState('');
  const [userRoll, setUserRoll] = useState('');
  const [userRole, setUserRole] = useState<'Student' | 'Teacher'>('Student');
  const [userBatch, setUserBatch] = useState('Class 10 Board');
  const [userFeeStatus, setUserFeeStatus] = useState<'Paid' | 'Pending'>('Paid');
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);

  // 2. Courses form + Edit state
  const [courseTitle, setCourseTitle] = useState('');
  const [courseSubtitle, setCourseSubtitle] = useState('Class 10 Board Complete Batch');
  const [courseCat, setCourseCat] = useState<string>(defaultCategory);
  const [courseInstructor, setCourseInstructor] = useState('Prof. Rakesh Sharma');
  const [courseDuration, setCourseDuration] = useState('10 Months');
  const [courseMedium, setCourseMedium] = useState('Hindi & English');
  const [courseFee, setCourseFee] = useState('999');
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  // 2b. Home Hero 4-Course Auto-Slider state
  const [slideBadge, setSlideBadge] = useState('Featured Course');
  const [slideTitle, setSlideTitle] = useState('');
  const [slideSubtitle, setSlideSubtitle] = useState('');
  const [slideCta, setSlideCta] = useState('Join Now');
  const [slideCourseId, setSlideCourseId] = useState(courses[0]?.id || 'crs-class-10');
  const [slideTargetRoute, setSlideTargetRoute] = useState<PageRoute>('courses');
  const [slideImageUrl, setSlideImageUrl] = useState(ASSETS.studentAvatar);
  const [editingSlide, setEditingSlide] = useState<HeroCourseSlide | null>(null);

  // 3. Recorded Classes + Live Sessions forms & Edit states
  const [clsTitle, setClsTitle] = useState('');
  const [clsCategory, setClsCategory] = useState<string>(defaultCategory);
  const [clsSubject, setClsSubject] = useState('Science');
  const [clsInstructor, setClsInstructor] = useState('Prof. Rakesh Sharma');
  const [clsDuration, setClsDuration] = useState('35:00');
  const [clsVideoUrl, setClsVideoUrl] = useState('');
  const [clsVideoFileName, setClsVideoFileName] = useState('');
  const [clsThumbnailUrl, setClsThumbnailUrl] = useState('');
  const [clsDescription, setClsDescription] = useState('');
  const [editingClass, setEditingClass] = useState<RecordedClass | null>(null);

  const [liveTitle, setLiveTitle] = useState('');
  const [liveCategory, setLiveCategory] = useState<string>(defaultCategory);
  const [liveSubject, setLiveSubject] = useState('Mathematics');
  const [liveInstructor, setLiveInstructor] = useState('Prof. Rakesh Sharma');
  const [liveTimeSlot, setLiveTimeSlot] = useState('07:00 PM - 08:30 PM');
  const [liveDateLabel, setLiveDateLabel] = useState('Today');
  const [liveStreamUrl, setLiveStreamUrl] = useState('');
  const [editingLive, setEditingLive] = useState<LiveSession | null>(null);

  // 4. Notes & PDF form & Edit state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteType, setNoteType] = useState<StudyNote['noteType']>('PDF');
  const [noteCategory, setNoteCategory] = useState<string>(defaultCategory);
  const [noteSubject, setNoteSubject] = useState('Science');
  const [notePages, setNotePages] = useState('32');
  const [noteSizeMb, setNoteSizeMb] = useState('3.2 MB');
  const [notePreview, setNotePreview] = useState('');
  const [noteFileUrl, setNoteFileUrl] = useState('');
  const [noteFileName, setNoteFileName] = useState('');
  const [editingNote, setEditingNote] = useState<StudyNote | null>(null);

  // 5. Tests, MCQ Questions & Results forms & Edit states
  const [testTitle, setTestTitle] = useState('');
  const [testType, setTestType] = useState<TestSeries['testType']>('Mock Test');
  const [testCategory, setTestCategory] = useState<string>(defaultCategory);
  const [testDuration, setTestDuration] = useState('15');
  const [testMarks, setTestMarks] = useState('20');
  const [editingTest, setEditingTest] = useState<TestSeries | null>(null);

  const [mcqSubject, setMcqSubject] = useState('Science');
  const [mcqExamCategory, setMcqExamCategory] = useState<string>(defaultCategory);
  const [mcqQuizDate, setMcqQuizDate] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  const [quizBankClassFilter, setQuizBankClassFilter] = useState<string>('ALL');
  const [mcqQuestionHi, setMcqQuestionHi] = useState('');
  const [mcqQuestionEn, setMcqQuestionEn] = useState('');
  const [mcqOpt0, setMcqOpt0] = useState('');
  const [mcqOpt1, setMcqOpt1] = useState('');
  const [mcqOpt2, setMcqOpt2] = useState('');
  const [mcqOpt3, setMcqOpt3] = useState('');
  const [mcqCorrectIdx, setMcqCorrectIdx] = useState(0);
  const [mcqExpHi, setMcqExpHi] = useState('');
  const [editingMcq, setEditingMcq] = useState<McqQuestion | null>(null);

  const [resTitle, setResTitle] = useState('');
  const [resScore, setResScore] = useState('85');
  const [resTotalMarks, setResTotalMarks] = useState('100');
  const [resRank, setResRank] = useState('12');
  const [editingResult, setEditingResult] = useState<ExamResult | null>(null);

  // 6. Homework form & Edit state
  const [hwType, setHwType] = useState<'Homework' | 'Assignment'>('Homework');
  const [hwTitle, setHwTitle] = useState('');
  const [hwSubject, setHwSubject] = useState('Science');
  const [hwDueDate, setHwDueDate] = useState('05 Dec 2026');
  const [editingHw, setEditingHw] = useState<HomeworkItem | null>(null);

  // 7. Notices & Notifications forms & Edit states
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeCategory, setNoticeCategory] = useState<NoticeItem['category']>('Exam Alert');
  const [noticeBody, setNoticeBody] = useState('');
  const [noticePinned, setNoticePinned] = useState(true);
  const [editingNotice, setEditingNotice] = useState<NoticeItem | null>(null);

  const [notifTitle, setNotifTitle] = useState('');
  const [notifCategory, setNotifCategory] = useState<NotificationItem['category']>('Class');
  const [notifTargetRoute, setNotifTargetRoute] = useState<PageRoute>('live');
  const [editingNotif, setEditingNotif] = useState<NotificationItem | null>(null);

  // 8. Support Ticket Add/Edit + App Config + Active Student Profile
  const [newTicketSubject, setNewTicketSubject] = useState('');
  const [newTicketMessage, setNewTicketMessage] = useState('');
  const [editingTicket, setEditingTicket] = useState<SupportTicket | null>(null);

  const [cfgForm, setCfgForm] = useState<AppConfig>(appConfig);
  const [profileForm, setProfileForm] = useState<StudentProfile>(profile);

  useEffect(() => {
    setCfgForm(appConfig);
  }, [appConfig]);

  useEffect(() => {
    setProfileForm(profile);
  }, [profile]);

  // 10. Course Payments & Receipts
  const [payStudentName, setPayStudentName] = useState('');
  const [payRollNumber, setPayRollNumber] = useState('');
  const [payCourseId, setPayCourseId] = useState(courses[0]?.id || '');
  const [payAmount, setPayAmount] = useState(String(courses[0]?.feeInr ?? 999));
  const [payMethod, setPayMethod] = useState<PaymentRecord['paymentMethod']>('UPI');
  const [payAccountHint, setPayAccountHint] = useState('');
  const [payStatus, setPayStatus] = useState<PaymentRecord['status']>('Paid');
  const [payNotes, setPayNotes] = useState('');
  const [paySearch, setPaySearch] = useState('');
  const [payStatusFilter, setPayStatusFilter] = useState<'All' | PaymentRecord['status']>('All');
  const [editingPayment, setEditingPayment] = useState<PaymentRecord | null>(null);
  const [activeAdminReceipt, setActiveAdminReceipt] = useState<PaymentRecord | null>(null);

  // 9. Security
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passError, setPassError] = useState('');

  const [secRecoveryKey, setSecRecoveryKey] = useState('');
  const [secResetPass, setSecResetPass] = useState('');
  const [secResetConfirm, setSecResetConfirm] = useState('');
  const [secResetError, setSecResetError] = useState('');

  // Cloud Sync & Co-Admin states
  const [googleAuthBusy, setGoogleAuthBusy] = useState(false);
  const [forceSyncBusy, setForceSyncBusy] = useState(false);
  const [syncInlineError, setSyncInlineError] = useState('');
  const [coAdminUid, setCoAdminUid] = useState('');
  const [coAdminEmail, setCoAdminEmail] = useState('');

  useEffect(() => {
    if (isFirebaseAdmin) {
      setSyncInlineError('');
    }
  }, [isFirebaseAdmin]);

  const notify = (msg: string) => {
    setUploadErrorMsg('');
    if (!isFirebaseAdmin) {
      setStatusMsg(
        isHi
          ? `${msg} (अभी केवल इसी डिवाइस पर सेव — हर जगह भेजने के लिए 'Google से Sync चालू करें' दबाएं)`
          : `${msg} (Saved locally only — click 'Connect Google Sync' to sync everywhere)`
      );
    } else {
      setStatusMsg(msg);
    }
    setTimeout(() => setStatusMsg(''), 4500);
  };

  const notifyUploadError = (msg: string) => {
    setStatusMsg('');
    setUploadErrorMsg(msg);
    setTimeout(() => setUploadErrorMsg(''), 7000);
  };

  const handleTriggerGoogleSync = async () => {
    if (!onGoogleAdminSignIn) return;
    setGateError('');
    setSyncInlineError('');
    setGoogleAuthBusy(true);
    try {
      await onGoogleAdminSignIn();
      setSyncInlineError('');
      notify(
        unsyncedLocalCount > 0
          ? isHi
            ? 'Google Admin Sync चालू हो गया और सभी पेंडिंग बदलाव Cloud पर भेज दिए गए!'
            : 'Google Admin Sync connected and pending changes pushed to Cloud!'
          : isHi
            ? 'Google Admin क्लाउड सिंक चालू हो गया!'
            : 'Google Admin Cloud Sync connected!'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In cancelled';
      setGateError(msg);
      setSyncInlineError(msg);
    } finally {
      setGoogleAuthBusy(false);
    }
  };

  const handleForcePushCloud = async () => {
    if (!onForceSyncToCloud) return;
    setSyncInlineError('');
    setForceSyncBusy(true);
    try {
      await onForceSyncToCloud();
      notify(
        isHi
          ? 'सारा डेटा क्लाउड पर सिंक हो गया — अब हर ब्राउज़र व मोबाइल में दिखेगा!'
          : 'All data pushed to cloud — visible across every browser!'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Cloud sync failed';
      setSyncInlineError(msg);
      notify(msg);
    } finally {
      setForceSyncBusy(false);
    }
  };

  const verifyStoredPassword = async (candidate: string): Promise<boolean> => {
    const candidateHash = await hashPassword(candidate);
    const savedHash = localStorage.getItem(STORAGE_KEY);
    if (!savedHash) {
      const defaultHash = await hashPassword(DEFAULT_ADMIN_PASS);
      return candidateHash === defaultHash;
    }
    return candidateHash === savedHash;
  };

  const verifyRecoveryKey = async (candidate: string): Promise<boolean> => {
    const candidateHash = await hashPassword(candidate.trim());
    const masterHash = await hashPassword(MASTER_RECOVERY_KEY);
    return candidateHash === masterHash;
  };

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGateError('');
    setGateSuccess('');
    if (!passwordInput.trim()) {
      setGateError(isHi ? 'कृपया एडमिन पासवर्ड दर्ज करें।' : 'Please enter the admin password.');
      return;
    }
    setChecking(true);
    const ok = await verifyStoredPassword(passwordInput);
    setChecking(false);
    if (ok) {
      setPasswordInput('');
      setCfgForm(appConfig);
      setProfileForm(profile);
      onUnlock();
    } else {
      setGateError(
        isHi
          ? 'गलत पासवर्ड! केवल अधिकृत एडमिन ही प्रवेश कर सकते हैं।'
          : 'Incorrect password. Access denied.'
      );
    }
  };

  const handleRecoveryReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setGateError('');
    setGateSuccess('');

    if (!recoveryInput.trim() || !resetNewPass || !resetConfirmPass) {
      setGateError(
        isHi
          ? 'कृपया रिकवरी पासवर्ड और नया पासवर्ड भरें।'
          : 'Please enter the recovery key and new password.'
      );
      return;
    }
    if (resetNewPass.length < 6) {
      setGateError(
        isHi
          ? 'नया पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।'
          : 'New password must be at least 6 characters.'
      );
      return;
    }
    if (resetNewPass !== resetConfirmPass) {
      setGateError(
        isHi
          ? 'नया पासवर्ड और कन्फर्म पासवर्ड मेल नहीं खा रहे।'
          : 'New password and confirmation do not match.'
      );
      return;
    }

    setChecking(true);
    const ok = await verifyRecoveryKey(recoveryInput);
    if (!ok) {
      setChecking(false);
      setGateError(
        isHi
          ? 'गलत रिकवरी पासवर्ड! पासवर्ड रीसेट नहीं हो सका।'
          : 'Invalid recovery password. Reset denied.'
      );
      return;
    }

    const nextHash = await hashPassword(resetNewPass);
    localStorage.setItem(STORAGE_KEY, nextHash);
    setChecking(false);
    setRecoveryInput('');
    setResetNewPass('');
    setResetConfirmPass('');
    setGateMode('login');
    setGateSuccess(
      isHi
        ? 'पासवर्ड सफलतापूर्वक रीसेट हो गया! अब नए पासवर्ड से लॉगिन करें।'
        : 'Password reset successfully! Sign in with your new password.'
    );
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    if (!currentPass || !newPass || !confirmPass) {
      setPassError(isHi ? 'सभी पासवर्ड फ़ील्ड भरें।' : 'Please fill in all password fields.');
      return;
    }
    if (newPass.length < 6) {
      setPassError(
        isHi ? 'नया पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।' : 'New password must be at least 6 characters.'
      );
      return;
    }
    if (newPass !== confirmPass) {
      setPassError(
        isHi ? 'नया पासवर्ड और कन्फर्म पासवर्ड मेल नहीं खा रहे।' : 'New password and confirmation do not match.'
      );
      return;
    }
    const isCurrentValid = await verifyStoredPassword(currentPass);
    if (!isCurrentValid) {
      setPassError(isHi ? 'वर्तमान पासवर्ड गलत है।' : 'Current password is incorrect.');
      return;
    }
    const nextHash = await hashPassword(newPass);
    localStorage.setItem(STORAGE_KEY, nextHash);
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
    notify(isHi ? 'एडमिन पासवर्ड सफलतापूर्वक बदल दिया गया!' : 'Admin password updated successfully!');
  };

  const handleInPanelRecoveryReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecResetError('');
    if (!secRecoveryKey.trim() || !secResetPass || !secResetConfirm) {
      setSecResetError(isHi ? 'सभी फ़ील्ड भरें।' : 'Please fill all fields.');
      return;
    }
    if (secResetPass.length < 6) {
      setSecResetError(isHi ? 'नया पासवर्ड कम से कम 6 अक्षरों का हो।' : 'Minimum 6 characters required.');
      return;
    }
    if (secResetPass !== secResetConfirm) {
      setSecResetError(isHi ? 'दोनों पासवर्ड मेल नहीं खा रहे।' : 'Passwords do not match.');
      return;
    }
    const ok = await verifyRecoveryKey(secRecoveryKey);
    if (!ok) {
      setSecResetError(isHi ? 'गलत रिकवरी पासवर्ड!' : 'Invalid recovery password!');
      return;
    }
    const nextHash = await hashPassword(secResetPass);
    localStorage.setItem(STORAGE_KEY, nextHash);
    setSecRecoveryKey('');
    setSecResetPass('');
    setSecResetConfirm('');
    notify(isHi ? 'रिकवरी द्वारा एडमिन पासवर्ड रीसेट हो गया!' : 'Admin password reset via recovery key!');
  };

  // Category CRUD Handlers
  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newCategoryName.trim();
    if (!cleaned) return;
    if (categories.some((c) => c.toLowerCase() === cleaned.toLowerCase())) {
      notify(isHi ? 'यह श्रेणी पहले से मौजूद है।' : 'Category already exists.');
      return;
    }
    const updated = [...categories, cleaned];
    onUpdateAppConfig({ ...appConfig, categories: updated });
    setCfgForm((prev) => ({ ...prev, categories: updated }));
    setNewCategoryName('');
    notify(isHi ? `नई श्रेणी "${cleaned}" जोड़ दी गई!` : `Category "${cleaned}" added!`);
  };

  const handleSaveCategoryRename = (oldName: string) => {
    const cleaned = editingCatValue.trim();
    if (!cleaned) return;
    onRenameCategory(oldName, cleaned);
    setEditingCat(null);
    setEditingCatValue('');
    notify(isHi ? 'श्रेणी अपडेट कर दी गई!' : 'Category updated!');
  };

  const handleDeleteCategory = (name: string) => {
    if (categories.length <= 1) return;
    const nextCats = categories.filter((c) => c !== name);
    onUpdateAppConfig({ ...appConfig, categories: nextCats });
    setCfgForm((prev) => ({ ...prev, categories: nextCats }));
    notify(isHi ? 'श्रेणी हटाई गई!' : 'Category removed!');
  };

  // Password Gate Screen when locked
  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-[#F3F4FA] flex flex-col justify-center px-4 py-8">
        <div className="max-w-md w-full mx-auto">
          <button
            type="button"
            onClick={onLockAndExit}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#3B21A8] hover:underline mb-4 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {isHi ? 'ऐप पर वापस जाएं' : 'Back to App'}
          </button>

          <div className="bg-white rounded-3xl overflow-hidden shadow-xl border border-indigo-100">
            <div className="bg-gradient-to-br from-[#1E1470] via-[#28157A] to-[#4C2CE0] px-6 py-8 text-center text-white">
              <div className="flex justify-center mb-3">
                <GyanDharaLogo size="md" />
              </div>
              <h1 className="text-xl font-extrabold tracking-wide">{appConfig.brandName}</h1>
              <p className="text-xs font-semibold text-amber-300 mt-1">
                {isHi ? 'निजी एडमिन पैनल (पासवर्ड सुरक्षित)' : 'Private Admin Vault'}
              </p>
            </div>

            {gateMode === 'login' ? (
              <form onSubmit={handleUnlockSubmit} className="p-6 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <ShieldAlert className="w-4 h-4 text-[#3B21A8] shrink-0" />
                  <span>
                    {isHi
                      ? 'यह सेक्शन छात्रों से छिपा है। आगे बढ़ने के लिए अपना एडमिन पासवर्ड डालें।'
                      : 'Restricted owner area. Enter your admin password to unlock.'}
                  </span>
                </div>

                {gateSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{gateSuccess}</span>
                  </div>
                )}

                {gateError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                    {gateError}
                  </div>
                )}

                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showGatePass ? 'text' : 'password'}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder={isHi ? 'एडमिन पासवर्ड दर्ज करें' : 'Enter Admin Password'}
                    autoFocus
                    className="w-full pl-10 pr-11 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#3B21A8]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowGatePass((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showGatePass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={checking}
                  className="w-full py-3 text-sm font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl shadow-md hover:opacity-95 disabled:opacity-50 cursor-pointer"
                >
                  {checking
                    ? isHi
                      ? 'जाँच हो रही है...'
                      : 'Verifying...'
                    : isHi
                      ? 'एडमिन पैनल खोलें'
                      : 'Unlock Admin Panel'}
                </button>

                {onGoogleAdminSignIn && (
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <button
                      type="button"
                      disabled={googleAuthBusy}
                      onClick={handleTriggerGoogleSync}
                      className="w-full py-2.5 px-4 text-xs font-extrabold text-[#28157A] bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      {googleAuthBusy
                        ? isHi
                          ? 'Google से जुड़ रहा है...'
                          : 'Connecting Google...'
                        : isHi
                          ? 'Google से 1-क्लिक Admin लॉगिन (सभी ब्राउज़र Sync)'
                          : '1-Click Google Admin Login (Cross-Browser Sync)'}
                    </button>
                  </div>
                )}

                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setGateError('');
                      setGateSuccess('');
                      setGateMode('reset');
                    }}
                    className="text-xs font-bold text-[#3B21A8] hover:underline cursor-pointer"
                  >
                    {isHi ? 'पासवर्ड भूल गए? रिकवरी से रीसेट करें' : 'Forgot Password? Reset with Recovery Key'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRecoveryReset} className="p-6 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <KeyRound className="w-4 h-4 text-[#3B21A8] shrink-0" />
                  <span>
                    {isHi
                      ? 'मास्टर रिकवरी पासवर्ड डालकर नया एडमिन पासवर्ड सेट करें।'
                      : 'Enter your master recovery password to set a new admin password.'}
                  </span>
                </div>

                {gateError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                    {gateError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {isHi ? 'रिकवरी पासवर्ड (Recovery Password)' : 'Recovery Password'}
                  </label>
                  <input
                    type="password"
                    value={recoveryInput}
                    onChange={(e) => setRecoveryInput(e.target.value)}
                    placeholder={isHi ? 'रिकवरी पासवर्ड डालें' : 'Enter recovery password'}
                    autoFocus
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#3B21A8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {isHi ? 'नया एडमिन पासवर्ड' : 'New Admin Password'}
                  </label>
                  <input
                    type="password"
                    value={resetNewPass}
                    onChange={(e) => setResetNewPass(e.target.value)}
                    placeholder={isHi ? 'कम से कम 6 अक्षर' : 'Minimum 6 characters'}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#3B21A8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {isHi ? 'नया पासवर्ड कन्फर्म करें' : 'Confirm New Password'}
                  </label>
                  <input
                    type="password"
                    value={resetConfirmPass}
                    onChange={(e) => setResetConfirmPass(e.target.value)}
                    placeholder={isHi ? 'दोबारा नया पासवर्ड लिखें' : 'Re-enter new password'}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#3B21A8]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={checking}
                  className="w-full py-3 text-sm font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl shadow-md hover:opacity-95 disabled:opacity-50 cursor-pointer"
                >
                  {checking
                    ? isHi
                      ? 'रीसेट हो रहा है...'
                      : 'Resetting...'
                    : isHi
                      ? 'पासवर्ड रीसेट करें'
                      : 'Reset Admin Password'}
                </button>

                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setGateError('');
                      setGateMode('login');
                    }}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    {isHi ? '← लॉगिन स्क्रीन पर वापस जाएं' : '← Back to Admin Login'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  const tabs: {
    id: AdminSection;
    labelHi: string;
    labelEn: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'overview', labelHi: 'ओवरव्यू व श्रेणियाँ', labelEn: 'Overview & Categories', icon: LayoutDashboard },
    { id: 'results', labelHi: 'ऑफलाइन रिजल्ट चढ़ाएं', labelEn: 'Upload Results', icon: Award },
    { id: 'payments', labelHi: 'पेमेंट व रसीद', labelEn: 'Payments & Fees', icon: CreditCard },
    { id: 'classes', labelHi: 'क्लास अपलोड व लाइव', labelEn: 'Upload Class & Live', icon: Upload },
    { id: 'users', labelHi: `यूजर्स व लॉगिन (${loginUsers.length})`, labelEn: `Users (${loginUsers.length})`, icon: Users },
    { id: 'courses', labelHi: 'कोर्सेज', labelEn: 'Courses', icon: BookOpen },
    { id: 'notes', labelHi: 'नोट्स / PDF', labelEn: 'Notes & PDF', icon: FileText },
    { id: 'tests', labelHi: 'टेस्ट व क्विज़', labelEn: 'Tests & Quiz', icon: ClipboardCheck },
    { id: 'homework', labelHi: 'होमवर्क', labelEn: 'Homework', icon: ClipboardCheck },
    { id: 'notices', labelHi: 'नोटिस व अलर्ट', labelEn: 'Notices & Alerts', icon: Megaphone },
    { id: 'support', labelHi: 'सपोर्ट व ऐप सेटिंग्स', labelEn: 'Support & Settings', icon: Settings },
    { id: 'security', labelHi: 'सिक्योरिटी', labelEn: 'Security', icon: KeyRound },
  ];

  // Add Handlers
  const handleAddUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim()) return;
    const prefix = userRole === 'Teacher' ? 'FAC' : 'GD';
    onAddUser({
      id: `usr-${Date.now()}`,
      rollNumber: userRoll.trim() || `${prefix}${Math.floor(10300 + Math.random() * 899)}`,
      name: userName.trim(),
      role: userRole,
      batch: userBatch.trim() || 'Class 10 Board',
      feeStatus: userFeeStatus,
      active: true,
    });
    setUserName('');
    setUserRoll('');
    notify(isHi ? 'नया यूजर जोड़ा गया!' : 'New user added!');
  };

  const handleAddCourseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim()) return;
    const fee = Math.max(0, Number(courseFee) || 999);
    onAddCourse({
      id: `crs-${Date.now()}`,
      titleHi: courseTitle.trim(),
      titleEn: courseTitle.trim(),
      subtitleHi: courseSubtitle.trim() || `${courseCat} Complete Batch`,
      subtitleEn: courseSubtitle.trim() || `${courseCat} Complete Batch`,
      examCategory: courseCat,
      instructor: courseInstructor.trim() || 'Prof. Rakesh Sharma',
      duration: courseDuration.trim() || '10 Months',
      lecturesCount: 150,
      testsCount: 30,
      feeInr: fee,
      originalFeeInr: Math.max(fee, fee * 2),
      enrolled: false,
      startDate: '01 Dec 2026',
      medium: courseMedium.trim() || 'Bilingual',
      accentColor: 'bg-indigo-100 text-indigo-800',
      syllabusHighlights: ['Complete Syllabus Coverage', 'Weekly Ranked Mock Tests'],
    });
    setCourseTitle('');
    notify(isHi ? 'नया कोर्स बैच जोड़ दिया गया!' : 'New Course & Batch added!');
  };

  const handleAddHeroSlideSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideTitle.trim()) return;
    onAddHeroSlide({
      id: `slide-${Date.now()}`,
      badgeHi: slideBadge.trim() || 'Featured Course',
      badgeEn: slideBadge.trim() || 'Featured Course',
      titleHi: slideTitle.trim(),
      titleEn: slideTitle.trim(),
      subtitleHi: slideSubtitle.trim() || 'लाइव क्लास, PDF नोट्स और मॉक टेस्ट सीरीज',
      subtitleEn: slideSubtitle.trim() || 'Live classes, PDF notes & mock test series',
      ctaLabelHi: slideCta.trim() || 'Join Now',
      ctaLabelEn: slideCta.trim() || 'Join Now',
      targetCourseId: slideCourseId,
      targetRoute: slideTargetRoute,
      imageUrl: slideImageUrl.trim() || ASSETS.studentAvatar,
    });
    setSlideTitle('');
    setSlideSubtitle('');
    notify(isHi ? 'होम बैनर कोर्स स्लाइड जोड़ दी गई!' : 'Home hero course slide added!');
  };

  const handleVideoFilePick = async (
    e: React.ChangeEvent<HTMLInputElement>,
    mode: 'add' | 'edit'
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    // Auto-detect video duration cleanly and revoke temp object URL
    const probeUrl = URL.createObjectURL(file);
    const probe = document.createElement('video');
    probe.preload = 'metadata';
    probe.onloadedmetadata = () => {
      if (Number.isFinite(probe.duration) && probe.duration > 0) {
        const mins = Math.floor(probe.duration / 60);
        const secs = Math.floor(probe.duration % 60);
        const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        if (mode === 'add') setClsDuration(formatted);
        else
          setEditingClass((prev) =>
            prev ? { ...prev, durationLabel: formatted, durationMins: Math.max(1, mins) } : prev
          );
      }
      URL.revokeObjectURL(probeUrl);
    };
    probe.onerror = () => URL.revokeObjectURL(probeUrl);
    probe.src = probeUrl;

    try {
      const picked = await readPickedVideoFile(file);
      if (mode === 'add') {
        setClsVideoUrl(picked.url);
        setClsVideoFileName(picked.fileName);
        if (!clsTitle.trim()) {
          setClsTitle(file.name.replace(/\.[^/.]+$/, ''));
        }
        notify(isHi ? `वीडियो अपलोड के लिए तैयार: ${picked.fileName}` : `Video ready: ${picked.fileName}`);
      } else {
        setEditingClass((prev) =>
          prev ? { ...prev, videoUrl: picked.url, videoFileName: picked.fileName } : prev
        );
        notify(isHi ? `नया वीडियो तैयार: ${picked.fileName}` : `Video updated: ${picked.fileName}`);
      }
    } catch (err) {
      notifyUploadError(
        err instanceof Error
          ? err.message
          : isHi
            ? 'वीडियो फ़ाइल बहुत बड़ी है — कृपया YouTube लिंक पेस्ट करें।'
            : 'Video file too large for direct upload — please paste a YouTube or Drive URL.'
      );
    }
  };

  const handleThumbFilePick = async (
    e: React.ChangeEvent<HTMLInputElement>,
    mode: 'add' | 'edit'
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const picked = await readPickedResultFile(file);
      if (mode === 'add') {
        setClsThumbnailUrl(picked.url);
      } else {
        setEditingClass((prev) => (prev ? { ...prev, thumbnailUrl: picked.url } : prev));
      }
      notify(isHi ? 'थंबनेल इमेज अपलोड हो गई!' : 'Thumbnail image uploaded!');
    } catch (err) {
      notifyUploadError(
        err instanceof Error
          ? err.message
          : isHi
            ? 'थंबनेल इमेज अपलोड करने में त्रुटि आई।'
            : 'Failed to compress thumbnail image.'
      );
    }
  };

  const handleAddClassSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clsTitle.trim()) return;
    const parsedMins = parseInt(clsDuration.split(':')[0] || '35', 10) || 35;
    onAddClass({
      id: `cls-${Date.now()}`,
      titleHi: clsTitle.trim(),
      titleEn: clsTitle.trim(),
      courseCategory: clsCategory,
      subject: clsSubject.trim() || 'Science',
      instructor: clsInstructor.trim() || 'Prof. Rakesh Sharma',
      durationLabel: clsDuration.trim() || '35:00',
      durationMins: parsedMins,
      uploadDate: 'Today',
      watchedPercent: 0,
      bookmarked: false,
      summaryPoints: clsDescription.trim()
        ? clsDescription
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean)
        : ['Concept Explanation', 'Board & Exam PYQ Analysis'],
      videoUrl: clsVideoUrl.trim() || undefined,
      videoFileName: clsVideoFileName || undefined,
      thumbnailUrl: clsThumbnailUrl.trim() || undefined,
      description: clsDescription.trim() || undefined,
    });
    setClsTitle('');
    setClsVideoUrl('');
    setClsVideoFileName('');
    setClsThumbnailUrl('');
    setClsDescription('');
    notify(isHi ? 'क्लास सफलतापूर्वक अपलोड हो गई!' : 'Class uploaded and published!');
  };

  const handleAddLiveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveTitle.trim()) return;
    onAddLiveSession({
      id: `live-${Date.now()}`,
      titleHi: liveTitle.trim(),
      titleEn: liveTitle.trim(),
      instructor: liveInstructor.trim() || 'Prof. Rakesh Sharma',
      subject: liveSubject.trim() || 'Mathematics',
      examCategory: liveCategory,
      timeSlot: liveTimeSlot.trim() || '07:00 PM - 08:30 PM',
      dateLabel: liveDateLabel.trim() || 'Today',
      status: 'upcoming',
      viewersCount: 0,
      reminderSet: false,
      streamUrl: liveStreamUrl.trim() || undefined,
    });
    setLiveTitle('');
    setLiveStreamUrl('');
    notify(isHi ? 'लाइव सेशन शेड्यूल किया गया!' : 'Live session scheduled!');
  };

  const handleAddNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim()) return;
    onAddNote({
      id: `note-${Date.now()}`,
      titleHi: noteTitle.trim(),
      titleEn: noteTitle.trim(),
      subject: noteSubject.trim() || 'Science',
      noteType,
      examCategory: noteCategory,
      pages: Math.max(1, Number(notePages) || 24),
      sizeMb: noteSizeMb.trim() || '2.8 MB',
      updatedAt: 'Today',
      author: 'GYAN DHARA Editorial',
      previewText:
        notePreview.trim() ||
        (noteFileName
          ? `Attached PDF: ${noteFileName}`
          : 'High-yield revision summary prepared by GYAN DHARA faculty.'),
      fileUrl: noteFileUrl.trim() || undefined,
      fileName: noteFileName || (noteFileUrl.trim() ? 'PDF / Drive Link' : undefined),
    });
    setNoteTitle('');
    setNotePreview('');
    setNoteFileUrl('');
    setNoteFileName('');
    notify(isHi ? 'नोट्स / PDF अपलोड हो गया!' : 'Study Note / PDF uploaded!');
  };

  const handleAddTestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testTitle.trim()) return;
    onAddTestSeries({
      id: `test-${Date.now()}`,
      titleHi: testTitle.trim(),
      titleEn: testTitle.trim(),
      subtitleHi: `${testCategory} · Admin Created Test`,
      subtitleEn: `${testCategory} · Admin Created Test`,
      testType,
      examCategory: testCategory,
      durationMins: Math.max(1, Number(testDuration) || 15),
      totalMarks: Math.max(1, Number(testMarks) || 20),
      negativeMarking: '0.33 per wrong',
      questions: quizQuestions.length > 0 ? quizQuestions : [],
    });
    setTestTitle('');
    notify(isHi ? 'नई टेस्ट सीरीज जोड़ दी गई!' : 'New Test Series created!');
  };

  const handleAddMcqSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mcqQuestionHi.trim() || !mcqOpt0.trim() || !mcqOpt1.trim()) return;
    const qTextEn = mcqQuestionEn.trim() || mcqQuestionHi.trim();
    const o0 = mcqOpt0.trim();
    const o1 = mcqOpt1.trim();
    const o2 = mcqOpt2.trim() || 'None of the above';
    const o3 = mcqOpt3.trim() || 'All of the above';
    onAddQuestion({
      id: `q-${Date.now()}`,
      subject: mcqSubject.trim() || 'Science',
      examCategory: mcqExamCategory || defaultCategory,
      quizDate: mcqQuizDate || undefined,
      questionHi: mcqQuestionHi.trim(),
      questionEn: qTextEn,
      options: [
        { hi: o0, en: o0 },
        { hi: o1, en: o1 },
        { hi: o2, en: o2 },
        { hi: o3, en: o3 },
      ],
      correctIndex: mcqCorrectIdx,
      explanationHi: mcqExpHi.trim() || 'सही उत्तर विकल्प ' + String.fromCharCode(65 + mcqCorrectIdx) + ' है।',
      explanationEn: mcqExpHi.trim() || 'Correct option is ' + String.fromCharCode(65 + mcqCorrectIdx) + '.',
    });
    setMcqQuestionHi('');
    setMcqQuestionEn('');
    setMcqOpt0('');
    setMcqOpt1('');
    setMcqOpt2('');
    setMcqOpt3('');
    setMcqExpHi('');
    notify(isHi ? 'नया MCQ प्रश्न Daily Quiz व टेस्ट में जुड़ गया!' : 'MCQ added to Daily Quiz & Tests!');
  };

  const handleAddResultSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resTitle.trim()) return;
    const total = Math.max(1, Number(resTotalMarks) || 100);
    const score = Math.min(total, Math.max(0, Number(resScore) || 0));
    const accuracy = Math.round((score / total) * 100);
    onAddResult({
      id: `res-${Date.now()}`,
      testId: `custom-${Date.now()}`,
      testTitle: resTitle.trim(),
      date: '28 Nov 2026',
      score,
      totalMarks: total,
      correctCount: Math.round(score),
      wrongCount: Math.max(0, Math.round(total - score)),
      skippedCount: 0,
      rank: Math.max(1, Number(resRank) || 1),
      totalParticipants: 1200,
      accuracyPercent: accuracy,
      subjectBreakdown: [{ subject: 'Overall', correct: Math.round(score), total }],
    });
    setResTitle('');
    notify(isHi ? 'नया रिजल्ट रिकॉर्ड जोड़ा गया!' : 'New result added!');
  };

  const handleAddHomeworkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwTitle.trim()) return;
    onAddHomework({
      id: `hw-${Date.now()}`,
      itemType: hwType,
      titleHi: hwTitle.trim(),
      titleEn: hwTitle.trim(),
      subject: hwSubject.trim() || 'Science',
      instructor: 'GYAN DHARA Admin',
      dueDate: hwDueDate.trim() || '05 Dec 2026',
      status: 'pending',
    });
    setHwTitle('');
    notify(isHi ? 'नया होमवर्क असाइन किया गया!' : 'Homework assigned!');
  };

  const handleAddNoticeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim()) return;
    onPublishNotice({
      id: `not-${Date.now()}`,
      titleHi: noticeTitle.trim(),
      titleEn: noticeTitle.trim(),
      category: noticeCategory,
      date: '28 Nov 2026',
      pinned: noticePinned,
      bodyHi: noticeBody.trim() || 'Official notice from GYAN DHARA Admin Panel.',
      bodyEn: noticeBody.trim() || 'Official notice from GYAN DHARA Admin Panel.',
    });
    setNoticeTitle('');
    setNoticeBody('');
    notify(isHi ? 'नोटिस बोर्ड पर नया नोटिस प्रकाशित हो गया!' : 'Notice published!');
  };

  const handleAddNotifSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifTitle.trim()) return;
    onAddNotification({
      id: `notif-${Date.now()}`,
      titleHi: notifTitle.trim(),
      titleEn: notifTitle.trim(),
      timeAgo: 'Just now',
      category: notifCategory,
      read: false,
      targetRoute: notifTargetRoute,
    });
    setNotifTitle('');
    notify(isHi ? 'नोटिफिकेशन सभी छात्रों को भेजा गया!' : 'Notification broadcasted!');
  };

  const handleAddTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicketSubject.trim()) return;
    onAddTicket({
      id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
      subject: newTicketSubject.trim(),
      category: 'Admin Log',
      message: newTicketMessage.trim() || 'Added from Admin Console',
      createdAt: '28 Nov 2026',
      status: 'Open',
    });
    setNewTicketSubject('');
    setNewTicketMessage('');
    notify(isHi ? 'नया सपोर्ट टिकट जोड़ा गया!' : 'Support ticket added!');
  };

  const handleSaveAppConfig = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateAppConfig({
      ...appConfig,
      ...cfgForm,
      categories: appConfig.categories,
      homeTopBannerMode: cfgForm.homeTopBannerMode ?? appConfig.homeTopBannerMode,
      premiumPlanPrice: Math.max(0, Number(cfgForm.premiumPlanPrice) || 1999),
    });
    notify(isHi ? 'ऐप ब्रांडिंग और हेल्पलाइन सेटिंग्स सेव हो गईं!' : 'App settings & branding saved!');
  };

  const handleSaveStudentProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profileForm,
      overallProgress: Math.min(100, Math.max(0, Number(profileForm.overallProgress) || 0)),
    });
    notify(isHi ? 'एक्टिव छात्र प्रोफाइल अपडेट हो गया!' : 'Active student profile updated!');
  };

  const handleAddPaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payStudentName.trim()) return;
    const matchedCourse = courses.find((c) => c.id === payCourseId) || courses[0];
    const now = new Date();
    const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    const formattedDate = now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const formattedTime = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });

    onAddPayment({
      id: `pay-${Date.now()}`,
      transactionId: `TXN-GD-${datePart}-${Math.floor(1000 + Math.random() * 9000)}`,
      receiptNo: `GD-REC-${Math.floor(1050 + Math.random() * 8900)}`,
      studentName: payStudentName.trim(),
      rollNumber: payRollNumber.trim() || `GD${Math.floor(10300 + Math.random() * 899)}`,
      courseId: matchedCourse?.id || 'custom',
      courseTitle: matchedCourse
        ? isHi
          ? matchedCourse.titleHi
          : matchedCourse.titleEn
        : 'Custom Batch Fee',
      examCategory: matchedCourse?.examCategory || defaultCategory,
      amountInr: Math.max(0, Number(payAmount) || 0),
      paymentMethod: payMethod,
      paymentAccountHint: payAccountHint.trim() || (payMethod === 'Cash / Offline' ? 'Office Counter' : 'Verified'),
      paidAt: `${formattedDate}, ${formattedTime}`,
      status: payStatus,
      notes: payNotes.trim() || 'Recorded by Admin',
    });
    setPayStudentName('');
    setPayRollNumber('');
    setPayAccountHint('');
    setPayNotes('');
    notify(isHi ? 'नया पेमेंट रिकॉर्ड और रसीद जोड़ दी गई!' : 'Payment record & receipt added!');
  };

  const switchHomeTopBanner = (mode: 'course' | 'result') => {
    const nextConfig: AppConfig = { ...appConfig, homeTopBannerMode: mode };
    onUpdateAppConfig(nextConfig);
    setCfgForm((prev) => ({ ...prev, homeTopBannerMode: mode }));
    notify(
      mode === 'result'
        ? isHi
          ? 'होम पेज सबसे ऊपर: Result टॉपर पोस्टर चालू हो गया (Course बैनर बंद)!'
          : 'Home Top Banner ON: Result Posters (Course slider turned OFF)!'
        : isHi
          ? 'होम पेज सबसे ऊपर: Course स्लाइडर चालू हो गया (Result पोस्टर बंद)!'
          : 'Home Top Banner ON: Course Slider (Result banner turned OFF)!'
    );
  };

  const renderHomeTopBannerSwitch = () => (
    <div className="bg-white rounded-2xl border-2 border-indigo-200 p-4 sm:p-5 space-y-3 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-extrabold text-slate-900">
            {isHi
              ? 'होम पेज सबसे ऊपर बैनर कंट्रोल (एक चालू = दूसरा बंद)'
              : 'Home Top Banner Switch (One ON = Other OFF)'}
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {isHi
              ? 'होम पेज के सबसे ऊपर Course या Result में से कोई एक ही दिखेगा। Result पेज पर 3 टॉपर पोस्टर हमेशा दिखेंगे।'
              : 'Only one banner stays active at the top of the Home Page. Result Page always displays the 3 topper posters.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Option A: Course Top Banner */}
        <div
          className={`rounded-xl border p-3.5 space-y-2.5 transition-all ${
            homeTopBannerMode === 'course'
              ? 'bg-indigo-50/90 border-[#28157A]'
              : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold text-slate-900">
                {isHi ? `कोर्स बैनर स्लाइडर (${heroSlides.length})` : `Course Hero Slider (${heroSlides.length})`}
              </p>
              <p className="text-[11px] text-slate-600">
                {isHi ? 'सबसे ऊपर 4-कोर्स स्लाइडर' : 'Top 4-Course Auto Slider'}
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold whitespace-nowrap ${
                homeTopBannerMode === 'course'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {homeTopBannerMode === 'course'
                ? isHi
                  ? 'चालू (ON)'
                  : 'ON'
                : isHi
                  ? 'बंद (OFF)'
                  : 'OFF'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => switchHomeTopBanner(homeTopBannerMode === 'course' ? 'result' : 'course')}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl cursor-pointer whitespace-nowrap transition-colors ${
                homeTopBannerMode === 'course'
                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {homeTopBannerMode === 'course'
                ? isHi
                  ? 'बंद करें (Result चालू होगा)'
                  : 'Turn OFF (Switches Result ON)'
                : isHi
                  ? 'कोर्स चालू करें (Result बंद)'
                  : 'Turn ON (Switches Result OFF)'}
            </button>
            <button
              type="button"
              onClick={() => setSection('courses')}
              className="px-3 py-1.5 text-xs font-bold text-[#28157A] bg-white border border-indigo-200 hover:border-[#28157A] rounded-xl cursor-pointer whitespace-nowrap"
            >
              {isHi ? 'कोर्स जोड़ें / हटाएं' : 'Add / Remove Courses'}
            </button>
          </div>
        </div>

        {/* Option B: Result 3-Topper Poster Banner */}
        <div
          className={`rounded-xl border p-3.5 space-y-2.5 transition-all ${
            homeTopBannerMode === 'result'
              ? 'bg-amber-50/90 border-amber-500'
              : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold text-slate-900">
                {isHi
                  ? `रिजल्ट टॉपर पोस्टर बैनर (${topperPosters.length})`
                  : `Result Topper Posters (${topperPosters.length})`}
              </p>
              <p className="text-[11px] text-slate-600">
                {isHi ? 'सबसे ऊपर 16:9 टॉपर पोस्टर' : 'Top 16:9 Topper Slider'}
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold whitespace-nowrap ${
                homeTopBannerMode === 'result'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {homeTopBannerMode === 'result'
                ? isHi
                  ? 'चालू (ON)'
                  : 'ON'
                : isHi
                  ? 'बंद (OFF)'
                  : 'OFF'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => switchHomeTopBanner(homeTopBannerMode === 'result' ? 'course' : 'result')}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl cursor-pointer whitespace-nowrap transition-colors ${
                homeTopBannerMode === 'result'
                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {homeTopBannerMode === 'result'
                ? isHi
                  ? 'बंद करें (Course चालू होगा)'
                  : 'Turn OFF (Switches Course ON)'
                : isHi
                  ? 'रिजल्ट चालू करें (Course बंद)'
                  : 'Turn ON (Switches Course OFF)'}
            </button>
            <button
              type="button"
              onClick={() => setSection('results')}
              className="px-3 py-1.5 text-xs font-bold text-[#28157A] bg-white border border-indigo-200 hover:border-[#28157A] rounded-xl cursor-pointer whitespace-nowrap"
            >
              {isHi ? 'पोस्टर जोड़ें / हटाएं' : 'Add / Remove Posters'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-10">
      {/* Top Lock & Exit Bar */}
      <div className="bg-gradient-to-r from-[#1E1470] via-[#28157A] to-[#4C2CE0] text-white rounded-2xl shadow-md p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-wider uppercase text-amber-300">
            {appConfig.brandName} · A-TO-Z MASTER ADMIN
          </p>
          <h1 className="text-lg font-extrabold">
            {isHi ? 'संपूर्ण एडमिन नियंत्रण कक्ष (Add + Edit + Delete)' : 'Complete A-to-Z Admin Console (Add + Edit + Delete)'}
          </h1>
        </div>
        <button
          type="button"
          onClick={onLockAndExit}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-rose-900 bg-rose-100 rounded-xl hover:bg-white whitespace-nowrap cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          {isHi ? 'लॉक करें व बाहर जाएं' : 'Lock & Exit'}
        </button>
      </div>

      {/* Cross-Browser Cloud Live Sync Bar */}
      {isFirebaseAdmin ? (
        <div className="space-y-2.5">
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 sm:px-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-extrabold text-emerald-950 truncate">
                  {isHi
                    ? `सभी ब्राउज़र लाइव सिंक चालू है (${firebaseUserEmail || 'Google Admin'})`
                    : `Cross-Browser Live Sync Active (${firebaseUserEmail || 'Google Admin'})`}
                </p>
                <p className="text-[11px] text-emerald-800">
                  {unsyncedLocalCount > 0
                    ? isHi
                      ? `${unsyncedLocalCount} बदलाव अभी क्लाउड पर भेजे जाने बाकी हैं — 'अभी सारा डेटा Sync करें' दबाएं।`
                      : `${unsyncedLocalCount} pending local edits — click 'Sync All Now' to upload.`
                    : isHi
                      ? 'यहाँ जो भी रिजल्ट, पोस्टर या कोर्स अपलोड करेंगे वह हर ब्राउज़र और मोबाइल में तुरंत दिखेगा।'
                      : 'Every result, poster, or course uploaded here syncs live to all browsers & devices.'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={forceSyncBusy}
                onClick={handleForcePushCloud}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" />
                {forceSyncBusy
                  ? isHi
                    ? 'सिंक हो रहा है...'
                    : 'Syncing...'
                  : unsyncedLocalCount > 0
                    ? isHi
                      ? `अभी Sync करें (${unsyncedLocalCount})`
                      : `Sync All Now (${unsyncedLocalCount})`
                    : isHi
                      ? 'अभी सारा डेटा Sync करें'
                      : 'Sync All Now'}
              </button>
              {onGoogleAdminSignOut && (
                <button
                  type="button"
                  onClick={() => void onGoogleAdminSignOut()}
                  className="px-3 py-1.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl cursor-pointer whitespace-nowrap"
                >
                  {isHi ? 'Google बदलें' : 'Switch Google'}
                </button>
              )}
            </div>
          </div>

          {(syncInlineError || cloudSyncWarning) && (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl px-4 py-3 text-xs font-semibold text-rose-800 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{syncInlineError || cloudSyncWarning}</span>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs sm:text-sm font-extrabold text-amber-950">
                  {isHi
                    ? '⚠️ सभी ब्राउज़र में अपडेट भेजने के लिए Google Admin Sync चालू करें'
                    : '⚠️ Connect Google Admin Sync to update across all browsers'}
                </p>
                {unsyncedLocalCount > 0 && (
                  <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-extrabold">
                    {isHi ? `${unsyncedLocalCount} लोकल बदलाव पेंडिंग` : `${unsyncedLocalCount} pending`}
                  </span>
                )}
              </div>
              <p className="text-xs text-amber-900">
                {firebaseUserEmail
                  ? isHi
                    ? `जुड़ा खाता (${firebaseUserEmail}) Admin लिस्ट में नहीं है। मुख्य Admin Gmail से लॉगिन करें या Security टैब में UID जुड़वाएं।`
                    : `Signed-in account (${firebaseUserEmail}) is not authorized as Admin yet.`
                  : isHi
                    ? 'अभी बदलाव केवल इसी ब्राउज़र में रहेंगे। 1 क्लिक में Google से जुड़ने पर हर ब्राउज़र और मोबाइल में अपडेट दिखेगा।'
                    : 'Right now edits save only on this browser. Sign in with Google in 1 click so updates appear on all browsers.'}
              </p>
            </div>
            {onGoogleAdminSignIn && (
              <button
                type="button"
                disabled={googleAuthBusy}
                onClick={handleTriggerGoogleSync}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl shadow-sm hover:opacity-95 cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                {googleAuthBusy
                  ? isHi
                    ? 'कनेक्ट हो रहा है...'
                    : 'Connecting...'
                  : isHi
                    ? 'Google से Sync चालू करें'
                    : 'Connect Google Sync'}
              </button>
            )}
          </div>

          {(syncInlineError || cloudSyncWarning) && (
            <div className="bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-rose-800 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{syncInlineError || cloudSyncWarning}</span>
            </div>
          )}
        </div>
      )}

      {/* Scrollable A-to-Z Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold border whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                active
                  ? 'bg-[#28157A] text-white border-[#28157A] shadow-sm'
                  : 'bg-white text-slate-700 border-indigo-100 hover:border-indigo-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{isHi ? tab.labelHi : tab.labelEn}</span>
            </button>
          );
        })}
      </div>

      {uploadErrorMsg && (
        <div className="p-3.5 rounded-xl border border-rose-300 bg-rose-50 text-xs font-bold text-rose-800 flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
          <span>{uploadErrorMsg}</span>
        </div>
      )}

      {statusMsg && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
            isFirebaseAdmin
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-amber-50 border-amber-300 text-amber-900'
          }`}
        >
          {isFirebaseAdmin ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <ShieldAlert className="w-4 h-4 shrink-0 text-amber-600" />
          )}
          <span>{statusMsg}</span>
        </div>
      )}

      {/* 0. OVERVIEW & CLASS/EXAM CATEGORY MANAGER */}
      {section === 'overview' && (
        <div className="space-y-5">
          {renderHomeTopBannerSwitch()}

          {/* Quick Shortcuts: Class Upload & Home 4-Course Slider */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="bg-indigo-50/80 border border-indigo-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#28157A] text-white flex items-center justify-center shrink-0">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    {isHi ? 'क्लास वीडियो अपलोड करें' : 'Upload New Video Class'}
                  </h2>
                  <p className="text-xs text-slate-600">
                    {isHi ? 'वीडियो फाइल, YouTube लिंक और थंबनेल अपलोड करें।' : 'Upload video files, YouTube links & thumbnails.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSection('classes')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                {isHi ? 'क्लास अपलोड' : 'Class Upload'}
              </button>
            </div>

            <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    {isHi ? `होम बैनर 4-कोर्स स्लाइडर (${heroSlides.length})` : `Home Hero Course Slider (${heroSlides.length})`}
                  </h2>
                  <p className="text-xs text-slate-600">
                    {isHi ? 'होम पेज पर चलने वाले 4 कोर्स बैनर व फोटो एडिट करें।' : 'Edit the auto-running hero course slides & photos.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSection('courses')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl cursor-pointer whitespace-nowrap"
              >
                <Pencil className="w-3.5 h-3.5" />
                {isHi ? 'स्लाइडर एडिट करें' : 'Edit Slider'}
              </button>
            </div>
            <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    {isHi
                      ? `सभी छात्रों का ऑफलाइन बोर्ड रिजल्ट चढ़ाएं (${offlineResults.length})`
                      : `Publish All Students Offline Board Results (${offlineResults.length})`}
                  </h2>
                  <p className="text-xs text-slate-600">
                    {isHi
                      ? 'एक साथ सभी छात्रों के Objective/Subjective नंबर और Ans Paper अपलोड करें।'
                      : 'Enter Objective + Subjective marks & Answer Paper for all students at once.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSection('results')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                {isHi ? 'बोर्ड रिजल्ट चढ़ाएं' : 'Upload Board Results'}
              </button>
            </div>

            <div className="bg-purple-50/80 border border-purple-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#28157A] text-amber-300 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    {isHi
                      ? `AI से Daily Quiz बनाएं (${quizQuestions.length} MCQ)`
                      : `AI Daily Quiz Generator (${quizQuestions.length} MCQs)`}
                  </h2>
                  <p className="text-xs text-slate-600">
                    {isHi
                      ? 'AI को विषय बताएं — वह खुद खोजकर कितने भी MCQ देगा, 1 क्लिक में अपलोड करें।'
                      : 'Tell AI your topic — it finds bilingual MCQs for 1-click batch upload.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSection('tests')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                {isHi ? 'AI Quiz खोलें →' : 'Open AI Quiz →'}
              </button>
            </div>
          </div>

          {/* Dynamic Categories (Class 10, Class 9, Class 11, Class 12, etc.) */}
          <div className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Tags className="w-4 h-4 text-[#3B21A8]" />
                  {isHi
                    ? 'कक्षा एवं परीक्षा श्रेणियाँ (Class 10, 9, 11, 12, आदि जोड़ें व एडिट करें)'
                    : 'Manage Class & Exam Categories (Add / Rename / Delete)'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isHi
                    ? 'यहाँ जोड़ी या बदली गई श्रेणियाँ कोर्स, क्लास, लाइव, नोट्स व टेस्ट सभी ड्रॉपडाउन में तुरंत दिखेंगी।'
                    : 'Categories managed here appear immediately across Courses, Classes, Live, Notes & Tests dropdowns.'}
                </p>
              </div>
            </div>

            <form onSubmit={handleAddCategory} className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder={isHi ? 'नई कक्षा/श्रेणी जोड़ें (जैसे Class 10 Bihar Board, Class 8)' : 'Add new class or exam category (e.g. Class 10 Maths)'}
                className="flex-1 min-w-[220px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer whitespace-nowrap"
              >
                <PlusCircle className="w-4 h-4" />
                {isHi ? 'नई श्रेणी जोड़ें' : 'Add Category'}
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) =>
                editingCat === cat ? (
                  <div key={cat} className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-300 rounded-xl px-2.5 py-1.5">
                    <input
                      type="text"
                      value={editingCatValue}
                      onChange={(e) => setEditingCatValue(e.target.value)}
                      className="w-32 px-2 py-0.5 text-xs bg-white border border-indigo-200 rounded-lg font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveCategoryRename(cat)}
                      className="px-2 py-0.5 text-[11px] font-bold text-white bg-emerald-600 rounded-lg cursor-pointer"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCat(null)}
                      className="p-0.5 text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div
                    key={cat}
                    className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800"
                  >
                    <span>{cat}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCat(cat);
                        setEditingCatValue(cat);
                      }}
                      className="p-0.5 text-[#3B21A8] hover:bg-indigo-100 rounded cursor-pointer"
                      title="Edit category"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                    {categories.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat)}
                        className="p-0.5 text-rose-600 hover:bg-rose-100 rounded cursor-pointer"
                        title="Delete category"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                )
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { label: isHi ? 'लॉगिन किए गए यूजर्स' : 'Logged-In Users', count: loginUsers.length, tab: 'users' as AdminSection },
              { label: isHi ? 'पेमेंट व रसीदें' : 'Payment Records', count: payments.length, tab: 'payments' as AdminSection },
              { label: isHi ? 'यूजर्स (छात्र/शिक्षक)' : 'Users Directory', count: managedUsers.length, tab: 'users' as AdminSection },
              { label: isHi ? 'कोर्सेज व बैच' : 'Courses', count: courses.length, tab: 'courses' as AdminSection },
              { label: isHi ? 'रिकॉर्डेड क्लास' : 'Recorded Classes', count: classes.length, tab: 'classes' as AdminSection },
              { label: isHi ? 'लाइव सेशन' : 'Live Sessions', count: liveSessions.length, tab: 'classes' as AdminSection },
              { label: isHi ? 'स्टडी नोट्स / PDF' : 'Notes & PDF', count: notes.length, tab: 'notes' as AdminSection },
              { label: isHi ? 'टेस्ट सीरीज' : 'Test Series', count: tests.length, tab: 'tests' as AdminSection },
              { label: isHi ? 'MCQ प्रश्न बैंक' : 'Quiz Questions', count: quizQuestions.length, tab: 'tests' as AdminSection },
              { label: isHi ? 'ऑफलाइन रिजल्ट (Class 10 / 12 आदि)' : 'Offline Results', count: offlineResults.length, tab: 'results' as AdminSection },
              { label: isHi ? 'ऑनलाइन रिजल्ट्स' : 'Online Results', count: results.length, tab: 'tests' as AdminSection },
              { label: isHi ? 'होमवर्क व कार्य' : 'Homework', count: homework.length, tab: 'homework' as AdminSection },
              { label: isHi ? 'नोटिस व अलर्ट' : 'Notices / Alerts', count: notices.length + notifications.length, tab: 'notices' as AdminSection },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => setSection(item.tab)}
                className="bg-white rounded-2xl border border-indigo-100 p-4 text-left hover:border-[#3B21A8] hover:shadow-sm transition-all cursor-pointer"
              >
                <p className="text-[11px] font-semibold text-slate-500">{item.label}</p>
                <p className="text-2xl font-extrabold font-mono tabular-nums text-[#28157A] mt-1">
                  {item.count}
                </p>
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-indigo-100 p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {isHi ? 'पूरा ऐप डेटा डिफ़ॉल्ट पर रीसेट करें' : 'Restore Default App Data'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isHi
                  ? 'यह केवल डेमो डेटा को शुरुआत की स्थिति में लाता है (आपका एडमिन पासवर्ड सुरक्षित रहेगा)।'
                  : 'Resets courses, classes, notices, and config back to defaults (admin password remains unchanged).'}
              </p>
            </div>
            {!confirmResetAll ? (
              <button
                type="button"
                onClick={() => setConfirmResetAll(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl hover:bg-rose-100 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                {isHi ? 'सभी डेटा रीसेट करें' : 'Reset All Data'}
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetAllData();
                    setConfirmResetAll(false);
                    notify(isHi ? 'सारा डेटा डिफ़ॉल्ट पर रीसेट हो गया!' : 'All data restored to defaults!');
                  }}
                  className="px-4 py-2 text-xs font-bold text-white bg-rose-600 rounded-xl cursor-pointer whitespace-nowrap"
                >
                  {isHi ? 'हाँ, रीसेट करें' : 'Confirm Reset'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetAll(false)}
                  className="px-3 py-2 text-xs font-bold text-slate-700 bg-slate-100 rounded-xl cursor-pointer whitespace-nowrap"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 0A. OFFLINE RESULTS & TOPPER POSTERS MANAGER */}
      {section === 'results' && (
        <div className="space-y-6">
          {renderHomeTopBannerSwitch()}

          <AdminTopperPosterManager
            lang={lang}
            posters={topperPosters}
            onAddPoster={onAddTopperPoster}
            onUpdatePoster={onUpdateTopperPoster}
            onDeletePoster={onDeleteTopperPoster}
            onResetPosters={onResetTopperPosters}
            onNotify={notify}
          />
          <AdminBoardResultManager
            lang={lang}
            categories={categories}
            managedUsers={managedUsers}
            offlineResults={offlineResults}
            onAddOfflineResult={onAddOfflineResult}
            onAddOfflineResultsBatch={onAddOfflineResultsBatch}
            onUpdateOfflineResult={onUpdateOfflineResult}
            onDeleteOfflineResult={onDeleteOfflineResult}
            onNotify={notify}
          />
        </div>
      )}

      {/* 0B. PAYMENTS & FEE RECEIPTS */}
      {section === 'payments' && (() => {
        const collectedTotal = payments
          .filter((p) => p.status === 'Paid')
          .reduce((acc, p) => acc + p.amountInr, 0);
        const pendingTotal = payments
          .filter((p) => p.status === 'Pending')
          .reduce((acc, p) => acc + p.amountInr, 0);
        const filteredPayments = payments.filter((p) => {
          const matchesStatus = payStatusFilter === 'All' || p.status === payStatusFilter;
          const q = paySearch.trim().toLowerCase();
          const matchesQuery =
            !q ||
            p.studentName.toLowerCase().includes(q) ||
            p.rollNumber.toLowerCase().includes(q) ||
            p.receiptNo.toLowerCase().includes(q) ||
            p.transactionId.toLowerCase().includes(q) ||
            p.courseTitle.toLowerCase().includes(q);
          return matchesStatus && matchesQuery;
        });

        return (
          <div className="space-y-5">
            {/* Revenue Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-white rounded-2xl border border-emerald-200 p-4">
                <p className="text-xs font-semibold text-slate-500">
                  {isHi ? 'कुल प्राप्त फीस (Paid)' : 'Total Collected (Paid)'}
                </p>
                <p className="text-2xl font-extrabold font-mono tabular-nums text-emerald-700 mt-1">
                  ₹{collectedTotal.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-amber-200 p-4">
                <p className="text-xs font-semibold text-slate-500">
                  {isHi ? 'बकाया फीस (Pending)' : 'Pending Fees'}
                </p>
                <p className="text-2xl font-extrabold font-mono tabular-nums text-amber-700 mt-1">
                  ₹{pendingTotal.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-indigo-100 p-4">
                <p className="text-xs font-semibold text-slate-500">
                  {isHi ? 'कुल रसीदें / ट्रांजेक्शन' : 'Total Transactions'}
                </p>
                <p className="text-2xl font-extrabold font-mono tabular-nums text-[#28157A] mt-1">
                  {payments.length}
                </p>
              </div>
            </div>

            {/* Add Offline / Manual Fee Payment */}
            <form onSubmit={handleAddPaymentSubmit} className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-4">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-[#3B21A8]" />
                {isHi ? 'नया फीस पेमेंट जोड़ें (ऑफलाइन / कैश / UPI रसीद)' : 'Record New Course Payment & Receipt'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  type="text"
                  value={payStudentName}
                  onChange={(e) => setPayStudentName(e.target.value)}
                  placeholder={isHi ? 'छात्र का नाम' : 'Student Name'}
                  className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  value={payRollNumber}
                  onChange={(e) => setPayRollNumber(e.target.value)}
                  placeholder="Roll ID (e.g. GD10239)"
                  className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
                <select
                  value={payCourseId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setPayCourseId(nextId);
                    const found = courses.find((c) => c.id === nextId);
                    if (found) setPayAmount(String(found.feeInr));
                  }}
                  className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {isHi ? c.titleHi : c.titleEn} (₹{c.feeInr})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={0}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  placeholder="Amount ₹"
                  className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as PaymentRecord['paymentMethod'])}
                  className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="UPI">UPI</option>
                  <option value="Cash / Offline">Cash / Offline</option>
                  <option value="Card">Card</option>
                  <option value="Netbanking">Netbanking</option>
                </select>
                <input
                  type="text"
                  value={payAccountHint}
                  onChange={(e) => setPayAccountHint(e.target.value)}
                  placeholder={isHi ? 'UPI ID / काउंटर / बैंक विवरण' : 'UPI / Counter / Bank Ref'}
                  className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
                <select
                  value={payStatus}
                  onChange={(e) => setPayStatus(e.target.value as PaymentRecord['status'])}
                  className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                  <option value="Refunded">Refunded</option>
                </select>
                <input
                  type="text"
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  placeholder={isHi ? 'नोट / टिप्पणी (वैकल्पिक)' : 'Notes (optional)'}
                  className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                {isHi ? 'पेमेंट जोड़ें व रसीद बनाएं' : 'Record Payment & Receipt'}
              </button>
            </form>

            {/* Edit Payment Box */}
            {editingPayment && (
              <div className="bg-indigo-50/70 rounded-2xl border border-indigo-200 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#28157A]">
                    {isHi ? `रसीद एडिट करें: ${editingPayment.receiptNo}` : `Edit Payment: ${editingPayment.receiptNo}`}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingPayment(null)}
                    className="p-1 text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <input
                    type="text"
                    value={editingPayment.studentName}
                    onChange={(e) => setEditingPayment({ ...editingPayment, studentName: e.target.value })}
                    placeholder="Student Name"
                    className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                  />
                  <input
                    type="number"
                    min={0}
                    value={editingPayment.amountInr}
                    onChange={(e) =>
                      setEditingPayment({ ...editingPayment, amountInr: Math.max(0, Number(e.target.value) || 0) })
                    }
                    placeholder="Amount ₹"
                    className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl font-mono"
                  />
                  <select
                    value={editingPayment.paymentMethod}
                    onChange={(e) =>
                      setEditingPayment({
                        ...editingPayment,
                        paymentMethod: e.target.value as PaymentRecord['paymentMethod'],
                      })
                    }
                    className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                  >
                    <option value="UPI">UPI</option>
                    <option value="Cash / Offline">Cash / Offline</option>
                    <option value="Card">Card</option>
                    <option value="Netbanking">Netbanking</option>
                  </select>
                  <select
                    value={editingPayment.status}
                    onChange={(e) =>
                      setEditingPayment({
                        ...editingPayment,
                        status: e.target.value as PaymentRecord['status'],
                      })
                    }
                    className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                    <option value="Refunded">Refunded</option>
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdatePayment(editingPayment);
                      setEditingPayment(null);
                      notify(isHi ? 'पेमेंट रिकॉर्ड अपडेट हो गया!' : 'Payment record updated!');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 rounded-xl cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    {isHi ? 'सेव करें' : 'Save'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingPayment(null)}
                    className="px-4 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-xl cursor-pointer"
                  >
                    {isHi ? 'रद्द करें' : 'Cancel'}
                  </button>
                </div>
              </div>
            )}

            {/* Payments Directory */}
            <div className="bg-white rounded-2xl border border-indigo-100 overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-bold text-sm text-slate-900">
                  {isHi ? `सभी कोर्स पेमेंट्स (${filteredPayments.length})` : `All Course Payments (${filteredPayments.length})`}
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={paySearch}
                    onChange={(e) => setPaySearch(e.target.value)}
                    placeholder={isHi ? 'नाम, रोल ID या रसीद खोजें...' : 'Search student, ID, receipt...'}
                    className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl w-52"
                  />
                  {(['All', 'Paid', 'Pending', 'Refunded'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setPayStatusFilter(st)}
                      className={`px-2.5 py-1 text-xs font-bold rounded-lg border cursor-pointer ${
                        payStatusFilter === st
                          ? 'bg-[#28157A] text-white border-[#28157A]'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2.5 px-4">Receipt / Txn</th>
                      <th className="py-2.5 px-4">Student</th>
                      <th className="py-2.5 px-4">Course</th>
                      <th className="py-2.5 px-4">Mode &amp; Date</th>
                      <th className="py-2.5 px-4">Amount</th>
                      <th className="py-2.5 px-4">Status</th>
                      <th className="py-2.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredPayments.map((rec) => (
                      <tr key={rec.id}>
                        <td className="py-3 px-4">
                          <p className="font-mono text-xs font-bold text-[#28157A]">{rec.receiptNo}</p>
                          <p className="font-mono text-[11px] text-slate-500">{rec.transactionId}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-900 text-xs">{rec.studentName}</p>
                          <p className="font-mono text-[11px] text-slate-500">{rec.rollNumber}</p>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-700 max-w-[200px] truncate">
                          {rec.courseTitle}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-600">
                          <p className="font-semibold">{rec.paymentMethod}</p>
                          <p className="text-[11px] text-slate-500">{rec.paidAt}</p>
                        </td>
                        <td className="py-3 px-4 font-mono font-extrabold tabular-nums text-slate-900">
                          ₹{rec.amountInr.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap ${
                              rec.status === 'Paid'
                                ? 'bg-emerald-100 text-emerald-800'
                                : rec.status === 'Pending'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {rec.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setActiveAdminReceipt(rec)}
                            className="p-1.5 text-[#3B21A8] hover:bg-indigo-50 rounded-lg cursor-pointer mr-1"
                            title="View Receipt"
                          >
                            <Receipt className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingPayment(rec)}
                            className="p-1.5 text-[#3B21A8] hover:bg-indigo-50 rounded-lg cursor-pointer mr-1"
                            title="Edit Payment"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDeletePayment(rec.id);
                              notify(isHi ? 'पेमेंट रिकॉर्ड हटाया गया' : 'Payment deleted');
                            }}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                            title="Delete Payment"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 1. USERS (Logged-In Accounts + Directory Add/Edit/Delete) */}
      {section === 'users' && (
        <div className="space-y-5">
          <AdminLoginUsersManager
            lang={lang}
            loginUsers={loginUsers}
            primaryAdminEmail={primaryAdminEmail}
            currentAdminUid={firebaseUserUid}
            onToggleBlockUser={onToggleBlockLoginUser ?? (() => {})}
            onDeleteLoginUser={onDeleteLoginUser ?? (() => {})}
            onNotify={notify}
          />

          <form onSubmit={handleAddUserSubmit} className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#3B21A8]" />
              {isHi ? 'नया छात्र या शिक्षक जोड़ें' : 'Add New Student or Teacher'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder={isHi ? 'पूरा नाम' : 'Full Name'}
                className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
              <input
                type="text"
                value={userRoll}
                onChange={(e) => setUserRoll(e.target.value)}
                placeholder="ID (e.g. GD10238)"
                className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-mono"
              />
              <select
                value={userRole}
                onChange={(e) => setUserRole(e.target.value as 'Student' | 'Teacher')}
                className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="Student">Student</option>
                <option value="Teacher">Teacher</option>
              </select>
              <input
                type="text"
                value={userBatch}
                onChange={(e) => setUserBatch(e.target.value)}
                placeholder={isHi ? 'बैच / कक्षा (जैसे Class 10)' : 'Batch / Class'}
                className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
              <select
                value={userFeeStatus}
                onChange={(e) => setUserFeeStatus(e.target.value as 'Paid' | 'Pending')}
                className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              {isHi ? 'यूजर जोड़ें' : 'Add User'}
            </button>
          </form>

          {editingUser && (
            <div className="bg-indigo-50/70 rounded-2xl border border-indigo-200 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#28157A]">
                  {isHi ? `यूजर संपादित करें: ${editingUser.name}` : `Edit User: ${editingUser.name}`}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="p-1 text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <input
                  type="text"
                  value={editingUser.name}
                  onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                  placeholder="Name"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                />
                <input
                  type="text"
                  value={editingUser.rollNumber}
                  onChange={(e) => setEditingUser({ ...editingUser, rollNumber: e.target.value })}
                  placeholder="Roll ID"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl font-mono"
                />
                <select
                  value={editingUser.role}
                  onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as 'Student' | 'Teacher' })}
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                >
                  <option value="Student">Student</option>
                  <option value="Teacher">Teacher</option>
                </select>
                <input
                  type="text"
                  value={editingUser.batch}
                  onChange={(e) => setEditingUser({ ...editingUser, batch: e.target.value })}
                  placeholder="Batch"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                />
                <select
                  value={editingUser.feeStatus}
                  onChange={(e) => setEditingUser({ ...editingUser, feeStatus: e.target.value as 'Paid' | 'Pending' })}
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                >
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateUser(editingUser);
                    setEditingUser(null);
                    notify(isHi ? 'यूजर विवरण अपडेट हो गया!' : 'User updated!');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 rounded-xl cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  {isHi ? 'बदलाव सेव करें' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-xl cursor-pointer"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-indigo-100 overflow-hidden">
            <div className="p-4 border-b border-slate-100 font-bold text-sm text-slate-900">
              {isHi ? `पंजीकृत छात्र एवं शिक्षक (${managedUsers.length})` : `Users Directory (${managedUsers.length})`}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-2.5 px-4">ID</th>
                    <th className="py-2.5 px-4">Name</th>
                    <th className="py-2.5 px-4">Role</th>
                    <th className="py-2.5 px-4">Batch</th>
                    <th className="py-2.5 px-4">Fee</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {managedUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 px-4 font-mono text-xs text-slate-600">{u.rollNumber}</td>
                      <td className="py-3 px-4 font-semibold text-slate-900">{u.name}</td>
                      <td className="py-3 px-4 text-xs font-bold text-[#3B21A8]">{u.role}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{u.batch}</td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => onToggleUserFee(u.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                            u.feeStatus === 'Paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {u.feeStatus}
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => onToggleUserActive(u.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                            u.active
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {u.active ? 'Active' : 'Suspended'}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setEditingUser(u)}
                          className="p-1.5 text-[#3B21A8] hover:bg-indigo-50 rounded-lg cursor-pointer mr-1"
                          title="Edit User"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteUser(u.id);
                            notify(isHi ? 'यूजर हटाया गया' : 'User deleted');
                          }}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                          title="Delete User"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. COURSES, HERO 4-COURSE SLIDER & BATCHES (Add + Full Edit + Delete) */}
      {section === 'courses' && (
        <div className="space-y-6">
          {renderHomeTopBannerSwitch()}

          {/* Home Page 4-Course Auto-Scrolling Hero Slider Editor */}
          <div className="bg-white rounded-2xl border border-indigo-200 p-5 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  {isHi
                    ? `होम पेज बैनर: 4 चलने वाले कोर्स स्लाइड (${heroSlides.length})`
                    : `Home Hero Auto-Slider Courses (${heroSlides.length})`}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isHi
                    ? 'होम पेज के मुख्य बैनर में चलने वाले सभी कोर्स, टेक्स्ट, बटन और फोटो यहाँ से एडिट या जोड़ें।'
                    : 'Customize every running course banner slide, text, CTA button, and photo on the Home Page.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onResetHeroSlides();
                  setEditingSlide(null);
                  notify(isHi ? '4 डिफ़ॉल्ट कोर्स स्लाइड रीस्टोर हो गईं!' : 'Restored 4 default hero slides!');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {isHi ? '4 डिफ़ॉल्ट रीसेट' : 'Reset 4 Defaults'}
              </button>
            </div>

            {/* Active Hero Slides List with Reorder + Edit + Delete */}
            <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden">
              {heroSlides.map((s, idx) => (
                <div key={s.id} className="p-3.5 flex flex-wrap items-center justify-between gap-3 bg-slate-50/40">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <img
                      src={s.imageUrl}
                      alt={s.titleEn}
                      className="w-16 h-12 rounded-lg object-cover border border-indigo-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold text-[#3B21A8] bg-indigo-50 px-2 py-0.5 rounded">
                        #{idx + 1} · {s.badgeHi}
                      </span>
                      <p className="text-sm font-bold text-slate-900 truncate mt-0.5">
                        {isHi ? s.titleHi : s.titleEn}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {isHi ? s.subtitleHi : s.subtitleEn}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onMoveHeroSlide(s.id, 'up')}
                      disabled={idx === 0}
                      className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg disabled:opacity-30 cursor-pointer"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveHeroSlide(s.id, 'down')}
                      disabled={idx === heroSlides.length - 1}
                      className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg disabled:opacity-30 cursor-pointer"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingSlide(s)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-[#3B21A8] bg-indigo-50 hover:bg-indigo-100 rounded-lg cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    {heroSlides.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteHeroSlide(s.id);
                          notify(isHi ? 'स्लाइड हटाई गई' : 'Hero slide deleted');
                        }}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                        title="Delete Slide"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {editingSlide && (
              <div className="bg-indigo-50/70 rounded-xl border border-indigo-200 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-[#28157A]">
                    {isHi ? 'होम कोर्स स्लाइड संपादित करें' : 'Edit Hero Course Slide'}
                  </h3>
                  <button type="button" onClick={() => setEditingSlide(null)} className="p-1 cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={editingSlide.badgeHi}
                    onChange={(e) =>
                      setEditingSlide({ ...editingSlide, badgeHi: e.target.value, badgeEn: e.target.value })
                    }
                    placeholder="Badge (e.g. Course 1 · Class 10)"
                    className="px-3 py-2 text-xs bg-white border border-indigo-200 rounded-lg"
                  />
                  <input
                    type="text"
                    value={editingSlide.titleHi}
                    onChange={(e) => setEditingSlide({ ...editingSlide, titleHi: e.target.value })}
                    placeholder="Title (Hindi)"
                    className="px-3 py-2 text-xs bg-white border border-indigo-200 rounded-lg"
                  />
                  <input
                    type="text"
                    value={editingSlide.titleEn}
                    onChange={(e) => setEditingSlide({ ...editingSlide, titleEn: e.target.value })}
                    placeholder="Title (English)"
                    className="px-3 py-2 text-xs bg-white border border-indigo-200 rounded-lg"
                  />
                  <input
                    type="text"
                    value={editingSlide.subtitleHi}
                    onChange={(e) => setEditingSlide({ ...editingSlide, subtitleHi: e.target.value })}
                    placeholder="Subtitle (Hindi)"
                    className="px-3 py-2 text-xs bg-white border border-indigo-200 rounded-lg sm:col-span-2"
                  />
                  <input
                    type="text"
                    value={editingSlide.subtitleEn}
                    onChange={(e) => setEditingSlide({ ...editingSlide, subtitleEn: e.target.value })}
                    placeholder="Subtitle (English)"
                    className="px-3 py-2 text-xs bg-white border border-indigo-200 rounded-lg"
                  />
                  <input
                    type="text"
                    value={editingSlide.ctaLabelHi}
                    onChange={(e) =>
                      setEditingSlide({ ...editingSlide, ctaLabelHi: e.target.value, ctaLabelEn: e.target.value })
                    }
                    placeholder="Button Text (Join Now)"
                    className="px-3 py-2 text-xs bg-white border border-indigo-200 rounded-lg"
                  />
                  <select
                    value={editingSlide.targetCourseId}
                    onChange={(e) => setEditingSlide({ ...editingSlide, targetCourseId: e.target.value })}
                    className="px-3 py-2 text-xs bg-white border border-indigo-200 rounded-lg"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.examCategory}: {c.titleEn}
                      </option>
                    ))}
                  </select>
                  <select
                    value={editingSlide.targetRoute}
                    onChange={(e) =>
                      setEditingSlide({ ...editingSlide, targetRoute: e.target.value as PageRoute })
                    }
                    className="px-3 py-2 text-xs bg-white border border-indigo-200 rounded-lg"
                  >
                    <option value="courses">Open Courses Page</option>
                    <option value="subscription">Open Buy / Subscription</option>
                    <option value="classes">Open Online Classes</option>
                    <option value="live">Open Live Classes</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <img
                    src={editingSlide.imageUrl}
                    alt="Slide preview"
                    className="w-16 h-12 rounded-lg object-cover border border-indigo-200 bg-white"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-[#3B21A8] rounded-lg cursor-pointer">
                    <ImageIcon className="w-3.5 h-3.5" />
                    {isHi ? 'नया फोटो अपलोड करें' : 'Upload Slide Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (!file) return;
                        try {
                          const picked = await readPickedResultFile(file);
                          setEditingSlide((prev) => (prev ? { ...prev, imageUrl: picked.url } : prev));
                          notify(isHi ? 'स्लाइड फोटो अपलोड हो गया!' : 'Slide photo uploaded!');
                        } catch (err) {
                          notifyUploadError(
                            err instanceof Error ? err.message : 'Failed to process slide image.'
                          );
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={editingSlide.imageUrl.startsWith('data:') ? '' : editingSlide.imageUrl}
                    onChange={(e) => setEditingSlide({ ...editingSlide, imageUrl: e.target.value })}
                    placeholder="Or paste image URL..."
                    className="flex-1 min-w-[180px] px-3 py-2 text-xs bg-white border border-indigo-200 rounded-lg"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateHeroSlide(editingSlide);
                      setEditingSlide(null);
                      notify(isHi ? 'होम बैनर कोर्स अपडेट हो गया!' : 'Hero course slide updated!');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 rounded-xl cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save Slide
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingSlide(null)}
                    className="px-4 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Add New Hero Course Slide */}
            <form onSubmit={handleAddHeroSlideSubmit} className="pt-2 border-t border-slate-100 space-y-2.5">
              <p className="text-xs font-bold text-slate-700">
                {isHi ? 'स्लाइडर में नया कोर्स बैनर जोड़ें' : 'Add Another Course Slide'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                <input
                  type="text"
                  value={slideTitle}
                  onChange={(e) => setSlideTitle(e.target.value)}
                  placeholder={isHi ? 'बैनर कोर्स शीर्षक' : 'Banner Course Title'}
                  className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl sm:col-span-2"
                />
                <input
                  type="text"
                  value={slideBadge}
                  onChange={(e) => setSlideBadge(e.target.value)}
                  placeholder="Badge (e.g. Course 5)"
                  className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  value={slideCta}
                  onChange={(e) => setSlideCta(e.target.value)}
                  placeholder="Button (Join Now)"
                  className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  value={slideSubtitle}
                  onChange={(e) => setSlideSubtitle(e.target.value)}
                  placeholder={isHi ? 'विवरण (जैसे लाइव + PDF + टेस्ट)' : 'Subtitle'}
                  className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl sm:col-span-2"
                />
                <select
                  value={slideCourseId}
                  onChange={(e) => setSlideCourseId(e.target.value)}
                  className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.examCategory}: {c.titleEn}
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <select
                    value={slideTargetRoute}
                    onChange={(e) => setSlideTargetRoute(e.target.value as PageRoute)}
                    className="w-1/2 px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="courses">Courses</option>
                    <option value="subscription">Buy</option>
                  </select>
                  <label className="w-1/2 inline-flex items-center justify-center gap-1 px-2.5 py-2 text-xs font-bold text-[#3B21A8] bg-indigo-50 border border-indigo-200 rounded-xl cursor-pointer">
                    <ImageIcon className="w-3.5 h-3.5" />
                    Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (!file) return;
                        try {
                          const picked = await readPickedResultFile(file);
                          setSlideImageUrl(picked.url);
                          notify(isHi ? 'स्लाइड फोटो चुना गया!' : 'Slide photo selected!');
                        } catch (err) {
                          notifyUploadError(
                            err instanceof Error ? err.message : 'Failed to process slide image.'
                          );
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#28157A] rounded-xl cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                {isHi ? 'स्लाइडर में जोड़ें' : 'Add Slide to Banner'}
              </button>
            </form>
          </div>

          <form onSubmit={handleAddCourseSubmit} className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">
              {isHi ? 'नया कोर्स बैच जोड़ें' : 'Create New Course Batch'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <input
                type="text"
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                placeholder={isHi ? 'कोर्स का नाम (जैसे Class 10th Maths Special)' : 'Course Title'}
                className="px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl sm:col-span-2"
              />
              <select
                value={courseCat}
                onChange={(e) => setCourseCat(e.target.value)}
                className="px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={courseSubtitle}
                onChange={(e) => setCourseSubtitle(e.target.value)}
                placeholder="Subtitle (e.g. Science, Maths, SST)"
                className="px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
              <input
                type="text"
                value={courseInstructor}
                onChange={(e) => setCourseInstructor(e.target.value)}
                placeholder="Instructor"
                className="px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={courseDuration}
                  onChange={(e) => setCourseDuration(e.target.value)}
                  placeholder="Duration"
                  className="w-1/2 px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
                <input
                  type="number"
                  value={courseFee}
                  onChange={(e) => setCourseFee(e.target.value)}
                  placeholder="Fee ₹"
                  className="w-1/2 px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
              </div>
              <input
                type="text"
                value={courseMedium}
                onChange={(e) => setCourseMedium(e.target.value)}
                placeholder="Medium (Hindi & English)"
                className="px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              {isHi ? 'कोर्स बैच बनाएं' : 'Create Course Batch'}
            </button>
          </form>

          {editingCourse && (
            <div className="bg-indigo-50/70 rounded-2xl border border-indigo-200 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#28157A]">
                  {isHi ? 'कोर्स संपादित करें' : 'Edit Course Details'}
                </h3>
                <button type="button" onClick={() => setEditingCourse(null)} className="p-1 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={editingCourse.titleHi}
                  onChange={(e) => setEditingCourse({ ...editingCourse, titleHi: e.target.value })}
                  placeholder="Title (Hindi)"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                />
                <input
                  type="text"
                  value={editingCourse.titleEn}
                  onChange={(e) => setEditingCourse({ ...editingCourse, titleEn: e.target.value })}
                  placeholder="Title (English)"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                />
                <select
                  value={editingCourse.examCategory}
                  onChange={(e) => setEditingCourse({ ...editingCourse, examCategory: e.target.value })}
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={editingCourse.subtitleHi}
                  onChange={(e) =>
                    setEditingCourse({
                      ...editingCourse,
                      subtitleHi: e.target.value,
                      subtitleEn: e.target.value,
                    })
                  }
                  placeholder="Subtitle"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                />
                <input
                  type="text"
                  value={editingCourse.instructor}
                  onChange={(e) => setEditingCourse({ ...editingCourse, instructor: e.target.value })}
                  placeholder="Instructor"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                />
                <input
                  type="text"
                  value={editingCourse.duration}
                  onChange={(e) => setEditingCourse({ ...editingCourse, duration: e.target.value })}
                  placeholder="Duration"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                />
                <input
                  type="number"
                  value={editingCourse.feeInr}
                  onChange={(e) =>
                    setEditingCourse({ ...editingCourse, feeInr: Math.max(0, Number(e.target.value) || 0) })
                  }
                  placeholder="Fee ₹"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl font-mono"
                />
                <input
                  type="number"
                  value={editingCourse.lecturesCount}
                  onChange={(e) =>
                    setEditingCourse({
                      ...editingCourse,
                      lecturesCount: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  placeholder="Lectures Count"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl font-mono"
                />
                <input
                  type="text"
                  value={editingCourse.medium}
                  onChange={(e) => setEditingCourse({ ...editingCourse, medium: e.target.value })}
                  placeholder="Medium"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateCourse(editingCourse);
                    setEditingCourse(null);
                    notify(isHi ? 'कोर्स अपडेट हो गया!' : 'Course updated!');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 rounded-xl cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  {isHi ? 'सेव करें' : 'Save Course'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingCourse(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-xl cursor-pointer"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-indigo-100 divide-y divide-slate-100">
            <div className="p-4 font-bold text-sm text-slate-900">
              {isHi ? `सभी कोर्सेज (${courses.length})` : `Manage All Courses (${courses.length})`}
            </div>
            {courses.map((c) => (
              <div key={c.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[11px] font-bold text-[#3B21A8] uppercase">
                    {c.examCategory} · {c.medium}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900">{isHi ? c.titleHi : c.titleEn}</h3>
                  <p className="text-xs text-slate-500">
                    {c.instructor} · {c.duration} · ₹{c.feeInr.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleCourseEnrolled(c.id)}
                    className={`px-3 py-1 text-xs font-bold rounded-lg cursor-pointer whitespace-nowrap ${
                      c.enrolled ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {c.enrolled ? 'Enrolled (Unlocked)' : 'Locked (Buy)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingCourse(c)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-[#3B21A8] bg-indigo-50 hover:bg-indigo-100 rounded-lg cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteCourse(c.id);
                      notify(isHi ? 'कोर्स हटाया गया' : 'Course deleted');
                    }}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. RECORDED CLASSES UPLOAD & LIVE SESSIONS (Add + Full Edit + Delete) */}
      {section === 'classes' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Upload Recorded Class */}
            <form onSubmit={handleAddClassSubmit} className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Upload className="w-4 h-4 text-[#3B21A8]" />
                  {isHi ? 'नई क्लास अपलोड करें (Upload Class Video)' : 'Upload New Class Video'}
                </h2>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-indigo-50 text-[#3B21A8]">
                  Video + Thumbnail
                </span>
              </div>

              <input
                type="text"
                value={clsTitle}
                onChange={(e) => setClsTitle(e.target.value)}
                placeholder={isHi ? 'क्लास का शीर्षक (जैसे कक्षा 10 विज्ञान – अध्याय 1)' : 'Class Video Title'}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={clsCategory}
                  onChange={(e) => setClsCategory(e.target.value)}
                  className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={clsSubject}
                  onChange={(e) => setClsSubject(e.target.value)}
                  placeholder="Subject (e.g. Science, Maths)"
                  className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  value={clsInstructor}
                  onChange={(e) => setClsInstructor(e.target.value)}
                  placeholder="Instructor"
                  className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  value={clsDuration}
                  onChange={(e) => setClsDuration(e.target.value)}
                  placeholder="Duration (35:00)"
                  className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
              </div>

              {/* Video Upload Picker + YouTube / Video URL */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-dashed border-indigo-200 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Video className="w-4 h-4 text-[#3B21A8]" />
                    {isHi ? 'छोटी वीडियो क्लिप (≤ 550 KB) या YouTube लिंक डालें' : 'Upload Small Clip (≤ 550 KB) or Paste YouTube/Video URL'}
                  </span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#3B21A8] rounded-lg hover:bg-[#28157A] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {isHi ? 'वीडियो फाइल चुनें' : 'Choose Video File'}
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => void handleVideoFilePick(e, 'add')}
                      className="hidden"
                    />
                  </label>
                </div>

                {clsVideoFileName && (
                  <p className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1">
                    ✓ Selected File: {clsVideoFileName}
                  </p>
                )}

                <input
                  type="text"
                  value={clsVideoUrl.startsWith('blob:') || clsVideoUrl.startsWith('data:') ? '' : clsVideoUrl}
                  onChange={(e) => {
                    setClsVideoUrl(e.target.value);
                    setClsVideoFileName('');
                  }}
                  placeholder={isHi ? 'यहाँ YouTube / MP4 वीडियो लिंक पेस्ट करें (https://...)' : 'Paste YouTube / MP4 Video URL (https://...)'}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                />
              </div>

              {/* Thumbnail Image Picker */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  {clsThumbnailUrl ? (
                    <img
                      src={clsThumbnailUrl}
                      alt="Class thumbnail preview"
                      className="w-12 h-8 rounded object-cover border border-indigo-200 shrink-0"
                    />
                  ) : (
                    <ImageIcon className="w-5 h-5 text-slate-400 shrink-0" />
                  )}
                  <span className="text-xs font-semibold text-slate-700 truncate">
                    {clsThumbnailUrl
                      ? isHi
                        ? 'थंबनेल तैयार है'
                        : 'Thumbnail ready'
                      : isHi
                        ? 'क्लास थंबनेल फोटो (वैकल्पिक)'
                        : 'Class Thumbnail Image (Optional)'}
                  </span>
                </div>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#3B21A8] bg-indigo-100 rounded-lg hover:bg-indigo-200 cursor-pointer whitespace-nowrap">
                  <ImageIcon className="w-3.5 h-3.5" />
                  {isHi ? 'फोटो चुनें' : 'Upload Thumbnail'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleThumbFilePick(e, 'add')}
                    className="hidden"
                  />
                </label>
              </div>

              <textarea
                rows={2}
                value={clsDescription}
                onChange={(e) => setClsDescription(e.target.value)}
                placeholder={isHi ? 'अध्याय का विवरण या मुख्य बिंदु (प्रति पंक्ति एक बिंदु)...' : 'Class description / topic summary...'}
                className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                {isHi ? 'क्लास अपलोड व पब्लिश करें' : 'Upload & Publish Class'}
              </button>
            </form>

            {/* Schedule Live Session */}
            <form onSubmit={handleAddLiveSubmit} className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Radio className="w-4 h-4 text-rose-600" />
                {isHi ? 'लाइव क्लास शेड्यूल करें' : 'Schedule Live Class'}
              </h2>
              <input
                type="text"
                value={liveTitle}
                onChange={(e) => setLiveTitle(e.target.value)}
                placeholder={isHi ? 'लाइव क्लास का शीर्षक' : 'Live Session Title'}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={liveCategory}
                  onChange={(e) => setLiveCategory(e.target.value)}
                  className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={liveSubject}
                  onChange={(e) => setLiveSubject(e.target.value)}
                  placeholder="Subject"
                  className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  value={liveInstructor}
                  onChange={(e) => setLiveInstructor(e.target.value)}
                  placeholder="Instructor"
                  className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  value={liveDateLabel}
                  onChange={(e) => setLiveDateLabel(e.target.value)}
                  placeholder="Date (Today / Tomorrow)"
                  className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <input
                type="text"
                value={liveTimeSlot}
                onChange={(e) => setLiveTimeSlot(e.target.value)}
                placeholder="Time Slot (07:00 PM - 08:30 PM)"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
              <input
                type="text"
                value={liveStreamUrl}
                onChange={(e) => setLiveStreamUrl(e.target.value)}
                placeholder={isHi ? 'YouTube Live / स्ट्रीम लिंक (वैकल्पिक)' : 'YouTube Live / Stream URL (Optional)'}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-rose-600 rounded-xl cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                {isHi ? 'लाइव सेशन जोड़ें' : 'Schedule Live'}
              </button>
            </form>
          </div>

          {editingLive && (
            <div className="bg-indigo-50/70 rounded-2xl border border-indigo-200 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#28157A]">
                  {isHi ? 'लाइव सेशन संपादित करें' : 'Edit Live Session'}
                </h3>
                <button type="button" onClick={() => setEditingLive(null)} className="p-1 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={editingLive.titleHi}
                  onChange={(e) => setEditingLive({ ...editingLive, titleHi: e.target.value, titleEn: e.target.value })}
                  placeholder="Title"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl sm:col-span-2"
                />
                <select
                  value={editingLive.examCategory}
                  onChange={(e) => setEditingLive({ ...editingLive, examCategory: e.target.value })}
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={editingLive.subject}
                  onChange={(e) => setEditingLive({ ...editingLive, subject: e.target.value })}
                  placeholder="Subject"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                />
                <input
                  type="text"
                  value={editingLive.instructor}
                  onChange={(e) => setEditingLive({ ...editingLive, instructor: e.target.value })}
                  placeholder="Instructor"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                />
                <input
                  type="text"
                  value={editingLive.timeSlot}
                  onChange={(e) => setEditingLive({ ...editingLive, timeSlot: e.target.value })}
                  placeholder="Time Slot"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                />
                <input
                  type="text"
                  value={editingLive.dateLabel}
                  onChange={(e) => setEditingLive({ ...editingLive, dateLabel: e.target.value })}
                  placeholder="Date Label"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                />
                <select
                  value={editingLive.status}
                  onChange={(e) => setEditingLive({ ...editingLive, status: e.target.value as LiveSession['status'] })}
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                >
                  <option value="live">live</option>
                  <option value="upcoming">upcoming</option>
                  <option value="completed">completed</option>
                </select>
                <input
                  type="text"
                  value={editingLive.streamUrl ?? ''}
                  onChange={(e) => setEditingLive({ ...editingLive, streamUrl: e.target.value })}
                  placeholder="YouTube Live / Stream URL"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateLiveSession(editingLive);
                    setEditingLive(null);
                    notify(isHi ? 'लाइव सेशन अपडेट हो गया!' : 'Live session updated!');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 rounded-xl cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Save Live Session
                </button>
                <button
                  type="button"
                  onClick={() => setEditingLive(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {editingClass && (
            <div className="bg-indigo-50/70 rounded-2xl border border-indigo-200 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#28157A]">
                  {isHi ? 'अपलोड की गई क्लास संपादित करें' : 'Edit Uploaded Class'}
                </h3>
                <button type="button" onClick={() => setEditingClass(null)} className="p-1 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={editingClass.titleHi}
                  onChange={(e) => setEditingClass({ ...editingClass, titleHi: e.target.value, titleEn: e.target.value })}
                  placeholder="Class Title"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl sm:col-span-2"
                />
                <select
                  value={editingClass.courseCategory}
                  onChange={(e) => setEditingClass({ ...editingClass, courseCategory: e.target.value })}
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={editingClass.subject}
                  onChange={(e) => setEditingClass({ ...editingClass, subject: e.target.value })}
                  placeholder="Subject"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                />
                <input
                  type="text"
                  value={editingClass.instructor}
                  onChange={(e) => setEditingClass({ ...editingClass, instructor: e.target.value })}
                  placeholder="Instructor"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                />
                <input
                  type="text"
                  value={editingClass.durationLabel}
                  onChange={(e) => setEditingClass({ ...editingClass, durationLabel: e.target.value })}
                  placeholder="Duration (35:00)"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl font-mono"
                />
                <input
                  type="text"
                  value={
                    editingClass.videoUrl &&
                    !editingClass.videoUrl.startsWith('blob:') &&
                    !editingClass.videoUrl.startsWith('data:')
                      ? editingClass.videoUrl
                      : ''
                  }
                  onChange={(e) => setEditingClass({ ...editingClass, videoUrl: e.target.value })}
                  placeholder="Video / YouTube URL"
                  className="px-3 py-2 text-xs bg-white border border-indigo-200 rounded-xl sm:col-span-2"
                />
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1 px-3 py-2 text-xs font-bold text-white bg-[#3B21A8] rounded-xl cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Video Clip
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => void handleVideoFilePick(e, 'edit')}
                      className="hidden"
                    />
                  </label>
                  <label className="inline-flex items-center gap-1 px-3 py-2 text-xs font-bold text-[#3B21A8] bg-white border border-indigo-200 rounded-xl cursor-pointer">
                    <ImageIcon className="w-3.5 h-3.5" />
                    Thumb
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handleThumbFilePick(e, 'edit')}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              <textarea
                rows={2}
                value={editingClass.description ?? ''}
                onChange={(e) => setEditingClass({ ...editingClass, description: e.target.value })}
                placeholder="Description"
                className="w-full p-2.5 text-xs bg-white border border-indigo-200 rounded-xl"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateClass(editingClass);
                    setEditingClass(null);
                    notify(isHi ? 'रिकॉर्डेड क्लास अपडेट हो गई!' : 'Recorded class updated!');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 rounded-xl cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Save Class
                </button>
                <button
                  type="button"
                  onClick={() => setEditingClass(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Live Sessions List */}
          <div className="bg-white rounded-2xl border border-indigo-100 divide-y divide-slate-100">
            <div className="p-4 font-bold text-sm text-slate-900">
              {isHi ? `लाइव क्लासेज (${liveSessions.length})` : `Live Sessions (${liveSessions.length})`}
            </div>
            {liveSessions.map((s) => (
              <div key={s.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">{isHi ? s.titleHi : s.titleEn}</p>
                  <p className="text-xs text-slate-500">
                    {s.examCategory} · {s.subject} · {s.instructor} · {s.dateLabel} ({s.timeSlot})
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onCycleLiveStatus(s.id);
                      notify(isHi ? 'लाइव स्टेटस बदला गया' : 'Live status updated');
                    }}
                    className={`px-3 py-1 text-xs font-bold rounded-lg uppercase cursor-pointer whitespace-nowrap ${
                      s.status === 'live'
                        ? 'bg-rose-600 text-white'
                        : s.status === 'upcoming'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {s.status} ↻
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingLive(s)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-[#3B21A8] bg-indigo-50 rounded-lg cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteLiveSession(s.id);
                      notify(isHi ? 'लाइव सेशन हटाया गया' : 'Live session deleted');
                    }}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Recorded Classes List */}
          <div className="bg-white rounded-2xl border border-indigo-100 divide-y divide-slate-100">
            <div className="p-4 font-bold text-sm text-slate-900">
              {isHi ? `अपलोड की गईं रिकॉर्डेड क्लासेज (${classes.length})` : `Uploaded Recorded Classes (${classes.length})`}
            </div>
            {classes.map((c) => (
              <div key={c.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {c.thumbnailUrl && (
                    <img
                      src={c.thumbnailUrl}
                      alt={c.titleEn}
                      className="w-14 h-10 rounded-lg object-cover border border-indigo-100 shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{isHi ? c.titleHi : c.titleEn}</p>
                    <p className="text-xs text-slate-500">
                      {c.courseCategory} · {c.subject} · {c.instructor} · {c.durationLabel}
                      {c.videoFileName ? ` · 🎬 ${c.videoFileName}` : c.videoUrl ? ' · 🔗 Video Linked' : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingClass(c)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-[#3B21A8] bg-indigo-50 rounded-lg cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteClass(c.id);
                      notify(isHi ? 'रिकॉर्डेड क्लास हटाई गई' : 'Recorded class deleted');
                    }}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. NOTES & PDF (Add + Full Edit + Delete) */}
      {section === 'notes' && (
        <div className="space-y-5">
          <form onSubmit={handleAddNoteSubmit} className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#3B21A8]" />
              {isHi ? 'नया स्टडी नोट्स / PDF जोड़ें' : 'Upload Study Note / PDF / PYQ'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder={isHi ? 'नोट्स का शीर्षक (जैसे कक्षा 10 विज्ञान नोट्स)' : 'Note / PDF Title'}
                className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl sm:col-span-2"
              />
              <select
                value={noteType}
                onChange={(e) => setNoteType(e.target.value as StudyNote['noteType'])}
                className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="PDF">PDF</option>
                <option value="Notes">Notes</option>
                <option value="PYQ">PYQ</option>
              </select>
              <select
                value={noteCategory}
                onChange={(e) => setNoteCategory(e.target.value)}
                className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={noteSubject}
                onChange={(e) => setNoteSubject(e.target.value)}
                placeholder="Subject"
                className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  value={notePages}
                  onChange={(e) => setNotePages(e.target.value)}
                  placeholder="Pages"
                  className="w-1/2 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
                <input
                  type="text"
                  value={noteSizeMb}
                  onChange={(e) => setNoteSizeMb(e.target.value)}
                  placeholder="Size (3.2 MB)"
                  className="w-1/2 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-dashed border-indigo-200 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-[#3B21A8]" />
                  {isHi
                    ? 'असली PDF फ़ाइल अपलोड करें (≤ 620 KB) या Google Drive लिंक डालें'
                    : 'Upload PDF File (≤ 620 KB) or Paste Google Drive / PDF URL'}
                </span>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#3B21A8] rounded-lg hover:bg-[#28157A] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {noteFileName || (isHi ? 'PDF चुनें' : 'Choose PDF')}
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      try {
                        const picked = await readPickedResultFile(file);
                        setNoteFileUrl(picked.url);
                        setNoteFileName(picked.fileName);
                        setNoteSizeMb(picked.sizeLabel);
                        if (!noteTitle.trim()) {
                          setNoteTitle(file.name.replace(/\.[^/.]+$/, ''));
                        }
                        notify(isHi ? `PDF तैयार है: ${picked.fileName}` : `PDF ready: ${picked.fileName}`);
                      } catch (err) {
                        notifyUploadError(err instanceof Error ? err.message : 'PDF upload failed');
                      }
                    }}
                    className="hidden"
                  />
                </label>
              </div>
              <input
                type="url"
                value={noteFileUrl.startsWith('data:') ? '' : noteFileUrl}
                onChange={(e) => {
                  setNoteFileUrl(e.target.value);
                  setNoteFileName(e.target.value.trim() ? 'Google Drive / PDF Link' : '');
                }}
                placeholder={isHi ? 'या Google Drive / PDF लिंक पेस्ट करें (https://...)' : 'Or paste Google Drive / PDF download link'}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
              />
            </div>

            <textarea
              rows={2}
              value={notePreview}
              onChange={(e) => setNotePreview(e.target.value)}
              placeholder={isHi ? 'प्रीव्यू सारांश (Preview text)...' : 'Preview summary text...'}
              className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              {isHi ? 'PDF / नोट्स प्रकाशित करें' : 'Publish Note'}
            </button>
          </form>

          {editingNote && (
            <div className="bg-indigo-50/70 rounded-2xl border border-indigo-200 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#28157A]">
                  {isHi ? 'नोट्स / PDF संपादित करें' : 'Edit Note / PDF'}
                </h3>
                <button type="button" onClick={() => setEditingNote(null)} className="p-1 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={editingNote.titleHi}
                  onChange={(e) => setEditingNote({ ...editingNote, titleHi: e.target.value, titleEn: e.target.value })}
                  placeholder="Note Title"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl sm:col-span-2"
                />
                <select
                  value={editingNote.noteType}
                  onChange={(e) => setEditingNote({ ...editingNote, noteType: e.target.value as StudyNote['noteType'] })}
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                >
                  <option value="PDF">PDF</option>
                  <option value="Notes">Notes</option>
                  <option value="PYQ">PYQ</option>
                </select>
                <select
                  value={editingNote.examCategory}
                  onChange={(e) => setEditingNote({ ...editingNote, examCategory: e.target.value })}
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={editingNote.subject}
                  onChange={(e) => setEditingNote({ ...editingNote, subject: e.target.value })}
                  placeholder="Subject"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={editingNote.pages}
                    onChange={(e) => setEditingNote({ ...editingNote, pages: Math.max(1, Number(e.target.value) || 1) })}
                    placeholder="Pages"
                    className="w-1/2 px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl font-mono"
                  />
                  <input
                    type="text"
                    value={editingNote.sizeMb}
                    onChange={(e) => setEditingNote({ ...editingNote, sizeMb: e.target.value })}
                    placeholder="Size"
                    className="w-1/2 px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                  />
                </div>
              </div>
              <textarea
                rows={2}
                value={editingNote.previewText}
                onChange={(e) => setEditingNote({ ...editingNote, previewText: e.target.value })}
                placeholder="Preview text"
                className="w-full p-3 text-sm bg-white border border-indigo-200 rounded-xl"
              />
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-[#3B21A8] bg-white border border-indigo-200 rounded-xl cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {editingNote.fileName || (isHi ? 'PDF बदलें / अपलोड' : 'Upload / Replace PDF')}
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      try {
                        const picked = await readPickedResultFile(file);
                        setEditingNote((prev) =>
                          prev
                            ? {
                                ...prev,
                                fileUrl: picked.url,
                                fileName: picked.fileName,
                                sizeMb: picked.sizeLabel,
                              }
                            : prev
                        );
                        notify(isHi ? `PDF तैयार है: ${picked.fileName}` : `PDF ready: ${picked.fileName}`);
                      } catch (err) {
                        notifyUploadError(err instanceof Error ? err.message : 'PDF upload failed');
                      }
                    }}
                    className="hidden"
                  />
                </label>
                <input
                  type="url"
                  value={
                    editingNote.fileUrl && !editingNote.fileUrl.startsWith('data:')
                      ? editingNote.fileUrl
                      : ''
                  }
                  onChange={(e) =>
                    setEditingNote({
                      ...editingNote,
                      fileUrl: e.target.value,
                      fileName: e.target.value.trim() ? 'Google Drive / PDF Link' : undefined,
                    })
                  }
                  placeholder={isHi ? 'या PDF / Google Drive लिंक...' : 'Or PDF / Drive URL...'}
                  className="flex-1 min-w-[180px] px-3 py-2 text-xs bg-white border border-indigo-200 rounded-xl"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateNote(editingNote);
                    setEditingNote(null);
                    notify(isHi ? 'नोट्स अपडेट हो गया!' : 'Note updated!');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 rounded-xl cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Save Note
                </button>
                <button
                  type="button"
                  onClick={() => setEditingNote(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-indigo-100 divide-y divide-slate-100">
            <div className="p-4 font-bold text-sm text-slate-900">
              {isHi ? `सभी नोट्स एवं PDF (${notes.length})` : `Study Notes & PDFs (${notes.length})`}
            </div>
            {notes.map((n) => (
              <div key={n.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold text-[#3B21A8]">
                    {n.noteType} · {n.examCategory} · {n.subject}
                  </span>
                  <p className="text-sm font-bold text-slate-900">{isHi ? n.titleHi : n.titleEn}</p>
                  <p className="text-xs text-slate-500">
                    {n.pages} Pages · {n.sizeMb}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingNote(n)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-[#3B21A8] bg-indigo-50 rounded-lg cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteNote(n.id);
                      notify(isHi ? 'नोट्स हटाया गया' : 'Note deleted');
                    }}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. TESTS, QUIZ QUESTIONS & EXAM RESULTS (Add + Full Edit + Delete) */}
      {section === 'tests' && (
        <div className="space-y-6">
          <AdminAiQuizStudio
            lang={lang}
            categories={categories}
            onUploadMcqsBatch={async (items) => {
              if (onAddQuestionsBatch) {
                await onAddQuestionsBatch(items);
              } else {
                items.forEach((item) => onAddQuestion(item));
              }
            }}
            onNotify={notify}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Add Test Series */}
            <form onSubmit={handleAddTestSubmit} className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Award className="w-4 h-4 text-[#3B21A8]" />
                {isHi ? 'नई टेस्ट सीरीज बनाएं' : 'Create Test Series'}
              </h2>
              <input
                type="text"
                value={testTitle}
                onChange={(e) => setTestTitle(e.target.value)}
                placeholder={isHi ? 'टेस्ट का नाम (जैसे Class 10 Science Mock #01)' : 'Test Series Title'}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={testType}
                  onChange={(e) => setTestType(e.target.value as TestSeries['testType'])}
                  className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="Chapter Wise Test">Chapter Wise Test</option>
                  <option value="Subject Test">Subject Test</option>
                  <option value="Full Length Test">Full Length Test</option>
                  <option value="Previous Year Test">Previous Year Test</option>
                  <option value="Mock Test">Mock Test</option>
                </select>
                <select
                  value={testCategory}
                  onChange={(e) => setTestCategory(e.target.value)}
                  className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  value={testDuration}
                  onChange={(e) => setTestDuration(e.target.value)}
                  placeholder="Mins"
                  className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
                <input
                  type="number"
                  value={testMarks}
                  onChange={(e) => setTestMarks(e.target.value)}
                  placeholder="Total Marks"
                  className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                {isHi ? 'टेस्ट सीरीज जोड़ें' : 'Add Test Series'}
              </button>
            </form>

            {/* Add MCQ Question */}
            <form onSubmit={handleAddMcqSubmit} className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">
                {isHi ? 'नया MCQ प्रश्न जोड़ें (Quiz व Test में)' : 'Add MCQ Question (Quiz & Tests)'}
              </h2>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={mcqExamCategory}
                  onChange={(e) => setMcqExamCategory(e.target.value)}
                  className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={mcqQuizDate}
                  onChange={(e) => setMcqQuizDate(e.target.value)}
                  className="px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  value={mcqSubject}
                  onChange={(e) => setMcqSubject(e.target.value)}
                  placeholder="Subject (e.g. Science)"
                  className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
                <select
                  value={mcqCorrectIdx}
                  onChange={(e) => setMcqCorrectIdx(Number(e.target.value))}
                  className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value={0}>Correct: Option A</option>
                  <option value={1}>Correct: Option B</option>
                  <option value={2}>Correct: Option C</option>
                  <option value={3}>Correct: Option D</option>
                </select>
              </div>
              <input
                type="text"
                value={mcqQuestionHi}
                onChange={(e) => setMcqQuestionHi(e.target.value)}
                placeholder={isHi ? 'प्रश्न (हिन्दी में)' : 'Question (Hindi / Primary)'}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
              <input
                type="text"
                value={mcqQuestionEn}
                onChange={(e) => setMcqQuestionEn(e.target.value)}
                placeholder="Question in English (Optional)"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={mcqOpt0}
                  onChange={(e) => setMcqOpt0(e.target.value)}
                  placeholder="Option A"
                  className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  value={mcqOpt1}
                  onChange={(e) => setMcqOpt1(e.target.value)}
                  placeholder="Option B"
                  className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  value={mcqOpt2}
                  onChange={(e) => setMcqOpt2(e.target.value)}
                  placeholder="Option C"
                  className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  value={mcqOpt3}
                  onChange={(e) => setMcqOpt3(e.target.value)}
                  placeholder="Option D"
                  className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <input
                type="text"
                value={mcqExpHi}
                onChange={(e) => setMcqExpHi(e.target.value)}
                placeholder={isHi ? 'व्याख्या (Explanation)' : 'Explanation'}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-emerald-600 rounded-xl cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                {isHi ? 'MCQ प्रश्न जोड़ें' : 'Add Question'}
              </button>
            </form>
          </div>

          {editingTest && (
            <div className="bg-indigo-50/70 rounded-2xl border border-indigo-200 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#28157A]">
                  {isHi ? 'टेस्ट सीरीज संपादित करें' : 'Edit Test Series'}
                </h3>
                <button type="button" onClick={() => setEditingTest(null)} className="p-1 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={editingTest.titleHi}
                  onChange={(e) => setEditingTest({ ...editingTest, titleHi: e.target.value, titleEn: e.target.value })}
                  placeholder="Test Title"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl sm:col-span-2"
                />
                <select
                  value={editingTest.examCategory}
                  onChange={(e) => setEditingTest({ ...editingTest, examCategory: e.target.value })}
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <select
                  value={editingTest.testType}
                  onChange={(e) => setEditingTest({ ...editingTest, testType: e.target.value as TestSeries['testType'] })}
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                >
                  <option value="Chapter Wise Test">Chapter Wise Test</option>
                  <option value="Subject Test">Subject Test</option>
                  <option value="Full Length Test">Full Length Test</option>
                  <option value="Previous Year Test">Previous Year Test</option>
                  <option value="Mock Test">Mock Test</option>
                </select>
                <input
                  type="number"
                  value={editingTest.durationMins}
                  onChange={(e) =>
                    setEditingTest({ ...editingTest, durationMins: Math.max(1, Number(e.target.value) || 1) })
                  }
                  placeholder="Duration Mins"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl font-mono"
                />
                <input
                  type="number"
                  value={editingTest.totalMarks}
                  onChange={(e) =>
                    setEditingTest({ ...editingTest, totalMarks: Math.max(1, Number(e.target.value) || 1) })
                  }
                  placeholder="Total Marks"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl font-mono"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateTestSeries(editingTest);
                    setEditingTest(null);
                    notify(isHi ? 'टेस्ट सीरीज अपडेट हो गई!' : 'Test series updated!');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 rounded-xl cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Save Test Series
                </button>
                <button
                  type="button"
                  onClick={() => setEditingTest(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {editingMcq && (
            <div className="bg-indigo-50/70 rounded-2xl border border-indigo-200 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#28157A]">
                  {isHi ? 'MCQ प्रश्न संपादित करें' : 'Edit MCQ Question'}
                </h3>
                <button type="button" onClick={() => setEditingMcq(null)} className="p-1 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <select
                  value={editingMcq.examCategory || defaultCategory}
                  onChange={(e) => setEditingMcq({ ...editingMcq, examCategory: e.target.value })}
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={editingMcq.quizDate || mcqQuizDate}
                  onChange={(e) => setEditingMcq({ ...editingMcq, quizDate: e.target.value })}
                  className="px-3 py-2 text-sm font-mono bg-white border border-indigo-200 rounded-xl"
                />
                <input
                  type="text"
                  value={editingMcq.subject}
                  onChange={(e) => setEditingMcq({ ...editingMcq, subject: e.target.value })}
                  placeholder="Subject"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                />
                <select
                  value={editingMcq.correctIndex}
                  onChange={(e) => setEditingMcq({ ...editingMcq, correctIndex: Number(e.target.value) })}
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                >
                  <option value={0}>Correct: Option A</option>
                  <option value={1}>Correct: Option B</option>
                  <option value={2}>Correct: Option C</option>
                  <option value={3}>Correct: Option D</option>
                </select>
              </div>
              <input
                type="text"
                value={editingMcq.questionHi}
                onChange={(e) => setEditingMcq({ ...editingMcq, questionHi: e.target.value })}
                placeholder="Question (Hindi)"
                className="w-full px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
              />
              <input
                type="text"
                value={editingMcq.questionEn}
                onChange={(e) => setEditingMcq({ ...editingMcq, questionEn: e.target.value })}
                placeholder="Question (English)"
                className="w-full px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
              />
              <div className="grid grid-cols-2 gap-2">
                {editingMcq.options.map((opt, idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={opt.hi}
                    onChange={(e) => {
                      const nextOpts = editingMcq.options.map((item, i) =>
                        i === idx ? { hi: e.target.value, en: e.target.value } : item
                      );
                      setEditingMcq({ ...editingMcq, options: nextOpts });
                    }}
                    placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                    className="px-3 py-2 text-xs bg-white border border-indigo-200 rounded-xl"
                  />
                ))}
              </div>
              <input
                type="text"
                value={editingMcq.explanationHi}
                onChange={(e) =>
                  setEditingMcq({
                    ...editingMcq,
                    explanationHi: e.target.value,
                    explanationEn: e.target.value,
                  })
                }
                placeholder="Explanation"
                className="w-full px-3 py-2 text-xs bg-white border border-indigo-200 rounded-xl"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateQuestion(editingMcq);
                    setEditingMcq(null);
                    notify(isHi ? 'MCQ प्रश्न अपडेट हो गया!' : 'Question updated!');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 rounded-xl cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Save Question
                </button>
                <button
                  type="button"
                  onClick={() => setEditingMcq(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Test Series List */}
          <div className="bg-white rounded-2xl border border-indigo-100 divide-y divide-slate-100">
            <div className="p-4 font-bold text-sm text-slate-900">
              {isHi ? `टेस्ट सीरीज (${tests.length})` : `Test Series (${tests.length})`}
            </div>
            {tests.map((t) => (
              <div key={t.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold text-[#3B21A8]">
                    {t.testType} · {t.examCategory}
                  </span>
                  <p className="text-sm font-bold text-slate-900">{isHi ? t.titleHi : t.titleEn}</p>
                  <p className="text-xs text-slate-500">
                    {t.questions.length} Questions · {t.durationMins} mins · {t.totalMarks} Marks
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingTest(t)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-[#3B21A8] bg-indigo-50 rounded-lg cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteTestSeries(t.id);
                      notify(isHi ? 'टेस्ट सीरीज हटाई गई' : 'Test series deleted');
                    }}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* MCQ Question Bank List */}
          <div className="bg-white rounded-2xl border border-indigo-100 divide-y divide-slate-100">
            <div className="p-4 flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-sm text-slate-900">
                {isHi ? `Daily Quiz व प्रश्न बैंक (${quizQuestions.length})` : `Quiz Question Bank (${quizQuestions.length})`}
              </span>
              <select
                value={quizBankClassFilter}
                onChange={(e) => setQuizBankClassFilter(e.target.value)}
                className="px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="ALL">{isHi ? 'सभी क्लास' : 'All Classes'}</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            {quizQuestions
              .filter((q) => quizBankClassFilter === 'ALL' || (q.examCategory || 'Class 10') === quizBankClassFilter)
              .map((q, idx) => (
              <div key={q.id} className="p-4 flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold text-[#3B21A8]">
                    Q{idx + 1} · {q.examCategory || 'Class 10'} · {q.subject}
                    {q.quizDate ? ` · ${q.quizDate}` : ''}
                  </span>
                  <p className="text-sm font-semibold text-slate-900">{isHi ? q.questionHi : q.questionEn}</p>
                  <p className="text-xs text-emerald-700 mt-1">
                    Ans: ({String.fromCharCode(65 + q.correctIndex)}) {q.options[q.correctIndex]?.hi}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingMcq(q)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-[#3B21A8] bg-indigo-50 rounded-lg cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteQuestion(q.id);
                      notify(isHi ? 'प्रश्न हटाया गया' : 'Question deleted');
                    }}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-bold text-[#28157A]">
              {isHi
                ? 'Class 10, Class 12, Class 9, BPSC, UPSC या SSC के ऑफलाइन रिजल्ट अपलोड करने के लिए "ऑफलाइन रिजल्ट चढ़ाएं" सेक्शन खोलें।'
                : 'To upload Offline Exam Results for Class 10, Class 12, BPSC, etc., open the Upload Results tab.'}
            </p>
            <button
              type="button"
              onClick={() => setSection('results')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer whitespace-nowrap"
            >
              <Award className="w-3.5 h-3.5" />
              {isHi ? 'ऑफलाइन रिजल्ट चढ़ाएं →' : 'Open Offline Results →'}
            </button>
          </div>

          {/* Exam Results Manager */}
          <div className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">
              {isHi ? `ऑनलाइन टेस्ट रिजल्ट प्रबंधन (${results.length})` : `Online Exam Results Manager (${results.length})`}
            </h2>
            <form onSubmit={handleAddResultSubmit} className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
              <input
                type="text"
                value={resTitle}
                onChange={(e) => setResTitle(e.target.value)}
                placeholder="Test Title (e.g. Class 10 Half-Yearly)"
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl sm:col-span-2"
              />
              <input
                type="number"
                value={resScore}
                onChange={(e) => setResScore(e.target.value)}
                placeholder="Score"
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono"
              />
              <input
                type="number"
                value={resTotalMarks}
                onChange={(e) => setResTotalMarks(e.target.value)}
                placeholder="Total Marks"
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono"
              />
              <button
                type="submit"
                className="px-3 py-2 text-xs font-bold text-white bg-[#3B21A8] rounded-xl cursor-pointer"
              >
                + Add Result
              </button>
            </form>

            {editingResult && (
              <div className="p-4 bg-indigo-50/70 rounded-xl border border-indigo-200 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input
                    type="text"
                    value={editingResult.testTitle}
                    onChange={(e) => setEditingResult({ ...editingResult, testTitle: e.target.value })}
                    className="px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg sm:col-span-2"
                  />
                  <input
                    type="number"
                    value={editingResult.score}
                    onChange={(e) => setEditingResult({ ...editingResult, score: Number(e.target.value) || 0 })}
                    className="px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg font-mono"
                  />
                  <input
                    type="number"
                    value={editingResult.rank}
                    onChange={(e) => setEditingResult({ ...editingResult, rank: Math.max(1, Number(e.target.value) || 1) })}
                    className="px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg font-mono"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const acc = Math.round((editingResult.score / Math.max(1, editingResult.totalMarks)) * 100);
                      onUpdateResult({ ...editingResult, accuracyPercent: acc });
                      setEditingResult(null);
                      notify(isHi ? 'रिजल्ट अपडेट हो गया!' : 'Result updated!');
                    }}
                    className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 rounded-lg cursor-pointer"
                  >
                    Save Result
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingResult(null)}
                    className="px-3 py-1.5 text-xs font-bold text-slate-600 bg-white rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="divide-y divide-slate-100">
              {results.map((r) => (
                <div key={r.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{r.testTitle}</p>
                    <p className="text-xs font-mono text-slate-500 tabular-nums">
                      Score: {r.score}/{r.totalMarks} ({r.accuracyPercent}%) · Rank #{r.rank} · {r.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingResult(r)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-[#3B21A8] bg-indigo-50 rounded-lg cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteResult(r.id);
                        notify(isHi ? 'रिजल्ट हटाया गया' : 'Result deleted');
                      }}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. HOMEWORK & GRADING (Add + Full Edit + Delete) */}
      {section === 'homework' && (
        <div className="space-y-5">
          <form onSubmit={handleAddHomeworkSubmit} className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-[#3B21A8]" />
              {isHi ? 'नया होमवर्क / असाइनमेंट दें' : 'Assign Homework / Assignment'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <select
                value={hwType}
                onChange={(e) => setHwType(e.target.value as 'Homework' | 'Assignment')}
                className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="Homework">Homework</option>
                <option value="Assignment">Assignment</option>
              </select>
              <input
                type="text"
                value={hwTitle}
                onChange={(e) => setHwTitle(e.target.value)}
                placeholder={isHi ? 'शीर्षक (जैसे कक्षा 10 गणित अभ्यास)' : 'Homework Title'}
                className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl sm:col-span-2"
              />
              <input
                type="text"
                value={hwSubject}
                onChange={(e) => setHwSubject(e.target.value)}
                placeholder="Subject"
                className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={hwDueDate}
                onChange={(e) => setHwDueDate(e.target.value)}
                placeholder="Due Date (05 Dec 2026)"
                className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                {isHi ? 'होमवर्क जोड़ें' : 'Assign Homework'}
              </button>
            </div>
          </form>

          {editingHw && (
            <div className="bg-indigo-50/70 rounded-2xl border border-indigo-200 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#28157A]">
                  {isHi ? 'होमवर्क संपादित करें व ग्रेड दें' : 'Edit Homework & Grade'}
                </h3>
                <button type="button" onClick={() => setEditingHw(null)} className="p-1 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <select
                  value={editingHw.itemType}
                  onChange={(e) => setEditingHw({ ...editingHw, itemType: e.target.value as 'Homework' | 'Assignment' })}
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                >
                  <option value="Homework">Homework</option>
                  <option value="Assignment">Assignment</option>
                </select>
                <input
                  type="text"
                  value={editingHw.titleHi}
                  onChange={(e) => setEditingHw({ ...editingHw, titleHi: e.target.value, titleEn: e.target.value })}
                  placeholder="Title"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl sm:col-span-2"
                />
                <input
                  type="text"
                  value={editingHw.subject}
                  onChange={(e) => setEditingHw({ ...editingHw, subject: e.target.value })}
                  placeholder="Subject"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                />
                <input
                  type="text"
                  value={editingHw.dueDate}
                  onChange={(e) => setEditingHw({ ...editingHw, dueDate: e.target.value })}
                  placeholder="Due Date"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                />
                <select
                  value={editingHw.status}
                  onChange={(e) => setEditingHw({ ...editingHw, status: e.target.value as HomeworkItem['status'] })}
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                >
                  <option value="pending">pending</option>
                  <option value="submitted">submitted</option>
                  <option value="graded">graded</option>
                </select>
                <input
                  type="text"
                  value={editingHw.marks ?? ''}
                  onChange={(e) => setEditingHw({ ...editingHw, marks: e.target.value })}
                  placeholder="Marks (e.g. 18/20)"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl font-mono"
                />
                <input
                  type="text"
                  value={editingHw.gradeNote ?? ''}
                  onChange={(e) => setEditingHw({ ...editingHw, gradeNote: e.target.value })}
                  placeholder="Grade Remark"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl sm:col-span-2"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateHomework(editingHw);
                    setEditingHw(null);
                    notify(isHi ? 'होमवर्क अपडेट हो गया!' : 'Homework updated!');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 rounded-xl cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Save Homework
                </button>
                <button
                  type="button"
                  onClick={() => setEditingHw(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-indigo-100 divide-y divide-slate-100">
            <div className="p-4 font-bold text-sm text-slate-900">
              {isHi ? `होमवर्क सूची एवं ग्रेडिंग (${homework.length})` : `Homework & Grading (${homework.length})`}
            </div>
            {homework.map((hw) => (
              <div key={hw.id} className="p-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold text-[#3B21A8]">
                    {hw.itemType} · {hw.subject} · Due {hw.dueDate}
                  </span>
                  <p className="text-sm font-bold text-slate-900">{isHi ? hw.titleHi : hw.titleEn}</p>
                  {hw.submissionText && (
                    <p className="text-xs text-slate-600 mt-0.5">Submission: {hw.submissionText}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase ${
                      hw.status === 'graded'
                        ? 'bg-emerald-100 text-emerald-800'
                        : hw.status === 'submitted'
                          ? 'bg-indigo-100 text-indigo-800'
                          : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {hw.status} {hw.marks ? `(${hw.marks})` : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingHw(hw)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-[#3B21A8] bg-indigo-50 rounded-lg cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit / Grade
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteHomework(hw.id);
                      notify(isHi ? 'होमवर्क हटाया गया' : 'Homework deleted');
                    }}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. NOTICES & PUSH NOTIFICATIONS (Add + Full Edit + Delete) */}
      {section === 'notices' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Publish Notice */}
            <form onSubmit={handleAddNoticeSubmit} className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[#3B21A8]" />
                {isHi ? 'नोटिस बोर्ड पर घोषणा डालें' : 'Publish Notice Board Announcement'}
              </h2>
              <input
                type="text"
                value={noticeTitle}
                onChange={(e) => setNoticeTitle(e.target.value)}
                placeholder={isHi ? 'नोटिस शीर्षक' : 'Notice Title'}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
              <div className="flex items-center gap-3">
                <select
                  value={noticeCategory}
                  onChange={(e) => setNoticeCategory(e.target.value as NoticeItem['category'])}
                  className="flex-1 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="Exam Alert">Exam Alert</option>
                  <option value="Batch Schedule">Batch Schedule</option>
                  <option value="Scholarship">Scholarship</option>
                  <option value="Holiday">Holiday</option>
                </select>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={noticePinned}
                    onChange={(e) => setNoticePinned(e.target.checked)}
                  />
                  Pin Top
                </label>
              </div>
              <textarea
                rows={3}
                value={noticeBody}
                onChange={(e) => setNoticeBody(e.target.value)}
                placeholder={isHi ? 'नोटिस का विवरण...' : 'Notice details...'}
                className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                {isHi ? 'नोटिस प्रकाशित करें' : 'Publish Notice'}
              </button>
            </form>

            {/* Broadcast Notification */}
            <form onSubmit={handleAddNotifSubmit} className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-600" />
                {isHi ? 'नया पुश नोटिफिकेशन भेजें' : 'Broadcast Notification Alert'}
              </h2>
              <input
                type="text"
                value={notifTitle}
                onChange={(e) => setNotifTitle(e.target.value)}
                placeholder={isHi ? 'नोटिफिकेशन संदेश लिखें' : 'Notification message'}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={notifCategory}
                  onChange={(e) => setNotifCategory(e.target.value as NotificationItem['category'])}
                  className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="Class">Class</option>
                  <option value="Test">Test</option>
                  <option value="Fee">Fee</option>
                  <option value="Notice">Notice</option>
                </select>
                <select
                  value={notifTargetRoute}
                  onChange={(e) => setNotifTargetRoute(e.target.value as PageRoute)}
                  className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="live">Open Live Classes</option>
                  <option value="test">Open Online Tests</option>
                  <option value="notice">Open Notice Board</option>
                  <option value="courses">Open Courses</option>
                  <option value="subscription">Open Subscription</option>
                </select>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-amber-600 rounded-xl cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                {isHi ? 'अलर्ट भेजें' : 'Send Notification'}
              </button>
            </form>
          </div>

          {editingNotice && (
            <div className="bg-indigo-50/70 rounded-2xl border border-indigo-200 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#28157A]">Edit Notice</h3>
                <button type="button" onClick={() => setEditingNotice(null)} className="p-1 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={editingNotice.titleHi}
                  onChange={(e) =>
                    setEditingNotice({ ...editingNotice, titleHi: e.target.value, titleEn: e.target.value })
                  }
                  placeholder="Notice Title"
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl sm:col-span-2"
                />
                <select
                  value={editingNotice.category}
                  onChange={(e) =>
                    setEditingNotice({ ...editingNotice, category: e.target.value as NoticeItem['category'] })
                  }
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                >
                  <option value="Exam Alert">Exam Alert</option>
                  <option value="Batch Schedule">Batch Schedule</option>
                  <option value="Scholarship">Scholarship</option>
                  <option value="Holiday">Holiday</option>
                </select>
              </div>
              <textarea
                rows={2}
                value={editingNotice.bodyHi}
                onChange={(e) =>
                  setEditingNotice({ ...editingNotice, bodyHi: e.target.value, bodyEn: e.target.value })
                }
                className="w-full p-3 text-sm bg-white border border-indigo-200 rounded-xl"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateNotice(editingNotice);
                    setEditingNotice(null);
                    notify(isHi ? 'नोटिस अपडेट हो गया!' : 'Notice updated!');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 rounded-xl cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Save Notice
                </button>
                <button
                  type="button"
                  onClick={() => setEditingNotice(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {editingNotif && (
            <div className="bg-indigo-50/70 rounded-2xl border border-indigo-200 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#28157A]">Edit Notification</h3>
                <button type="button" onClick={() => setEditingNotif(null)} className="p-1 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={editingNotif.titleHi}
                  onChange={(e) =>
                    setEditingNotif({ ...editingNotif, titleHi: e.target.value, titleEn: e.target.value })
                  }
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl sm:col-span-2"
                />
                <select
                  value={editingNotif.category}
                  onChange={(e) =>
                    setEditingNotif({
                      ...editingNotif,
                      category: e.target.value as NotificationItem['category'],
                    })
                  }
                  className="px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                >
                  <option value="Class">Class</option>
                  <option value="Test">Test</option>
                  <option value="Fee">Fee</option>
                  <option value="Notice">Notice</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateNotification(editingNotif);
                    setEditingNotif(null);
                    notify(isHi ? 'नोटिफिकेशन अपडेट हो गया!' : 'Notification updated!');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 rounded-xl cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Save Notification
                </button>
                <button
                  type="button"
                  onClick={() => setEditingNotif(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white rounded-2xl border border-indigo-100 divide-y divide-slate-100">
              <div className="p-4 font-bold text-sm text-slate-900">Notices ({notices.length})</div>
              {notices.map((n) => (
                <div key={n.id} className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold text-[#3B21A8]">{n.category} · {n.date}</span>
                    <p className="text-sm font-bold text-slate-900 truncate">{isHi ? n.titleHi : n.titleEn}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleNoticePin(n.id)}
                      className={`px-2 py-1 text-[11px] font-bold rounded-lg cursor-pointer ${
                        n.pinned ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {n.pinned ? 'Pinned' : 'Pin'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingNotice(n)}
                      className="p-1.5 text-[#3B21A8] hover:bg-indigo-50 rounded-lg cursor-pointer"
                      title="Edit Notice"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteNotice(n.id);
                        notify(isHi ? 'नोटिस हटाया गया' : 'Notice deleted');
                      }}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-indigo-100 divide-y divide-slate-100">
              <div className="p-4 font-bold text-sm text-slate-900">Notifications ({notifications.length})</div>
              {notifications.map((nf) => (
                <div key={nf.id} className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold text-[#3B21A8]">{nf.category} · {nf.timeAgo}</span>
                    <p className="text-sm font-semibold text-slate-900 truncate">{isHi ? nf.titleHi : nf.titleEn}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingNotif(nf)}
                      className="p-1.5 text-[#3B21A8] hover:bg-indigo-50 rounded-lg cursor-pointer"
                      title="Edit Notification"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteNotification(nf.id);
                        notify(isHi ? 'नोटिफिकेशन हटाया गया' : 'Notification deleted');
                      }}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 8. SUPPORT TICKETS, APP BRANDING & ACTIVE STUDENT PROFILE */}
      {section === 'support' && (
        <div className="space-y-6">
          {/* App Branding & Helpline Config */}
          <form onSubmit={handleSaveAppConfig} className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Settings className="w-4 h-4 text-[#3B21A8]" />
              {isHi ? 'ऐप ब्रांडिंग, हीरो बैनर, हेल्पलाइन व प्राइस सेटिंग्स' : 'App Branding, Hero Banner & Helpline Settings'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Brand Name</label>
                <input
                  type="text"
                  value={cfgForm.brandName}
                  onChange={(e) => setCfgForm((p) => ({ ...p, brandName: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Subtitle</label>
                <input
                  type="text"
                  value={cfgForm.brandSubtitle}
                  onChange={(e) => setCfgForm((p) => ({ ...p, brandSubtitle: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Premium Pass ₹</label>
                <input
                  type="number"
                  value={cfgForm.premiumPlanPrice}
                  onChange={(e) => setCfgForm((p) => ({ ...p, premiumPlanPrice: Number(e.target.value) }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Hero Headline</label>
                <input
                  type="text"
                  value={cfgForm.heroHeadline}
                  onChange={(e) => setCfgForm((p) => ({ ...p, heroHeadline: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Hero Subtitle (Hindi)</label>
                <input
                  type="text"
                  value={cfgForm.heroSubtitleHi}
                  onChange={(e) => setCfgForm((p) => ({ ...p, heroSubtitleHi: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Hero Subtitle (English)</label>
                <input
                  type="text"
                  value={cfgForm.heroSubtitleEn}
                  onChange={(e) => setCfgForm((p) => ({ ...p, heroSubtitleEn: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Helpline Phone</label>
                <input
                  type="text"
                  value={cfgForm.helplinePhone}
                  onChange={(e) => setCfgForm((p) => ({ ...p, helplinePhone: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">WhatsApp Number</label>
                <input
                  type="text"
                  value={cfgForm.whatsappNumber}
                  onChange={(e) => setCfgForm((p) => ({ ...p, whatsappNumber: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Support Email</label>
                <input
                  type="email"
                  value={cfgForm.supportEmail}
                  onChange={(e) => setCfgForm((p) => ({ ...p, supportEmail: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  {isHi ? 'ऑफिशियल UPI ID (फीस पेमेंट के लिए)' : 'Official UPI ID (For Fee Payments)'}
                </label>
                <input
                  type="text"
                  value={cfgForm.upiId ?? ''}
                  onChange={(e) => setCfgForm((p) => ({ ...p, upiId: e.target.value }))}
                  placeholder="gyandhara@okicici"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer"
            >
              {isHi ? 'ऐप सेटिंग्स सेव करें' : 'Save App Settings'}
            </button>
          </form>

          {/* Active Student Profile Control */}
          <form onSubmit={handleSaveStudentProfile} className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">
              {isHi ? 'एक्टिव छात्र प्रोफाइल नियंत्रण' : 'Active Student Profile Controls'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Student Name</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Roll Number</label>
                <input
                  type="text"
                  value={profileForm.rollNumber}
                  onChange={(e) => setProfileForm((p) => ({ ...p, rollNumber: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Target Exam / Class</label>
                <input
                  type="text"
                  value={profileForm.targetExam}
                  onChange={(e) => setProfileForm((p) => ({ ...p, targetExam: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Overall Progress (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={profileForm.overallProgress}
                  onChange={(e) => setProfileForm((p) => ({ ...p, overallProgress: Number(e.target.value) }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Batch Name</label>
                <input
                  type="text"
                  value={profileForm.batchName}
                  onChange={(e) => setProfileForm((p) => ({ ...p, batchName: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">City</label>
                <input
                  type="text"
                  value={profileForm.city}
                  onChange={(e) => setProfileForm((p) => ({ ...p, city: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Phone</label>
                <input
                  type="text"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Streak Days</label>
                <input
                  type="number"
                  value={profileForm.streakDays}
                  onChange={(e) => setProfileForm((p) => ({ ...p, streakDays: Number(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-bold text-white bg-emerald-600 rounded-xl cursor-pointer"
            >
              {isHi ? 'प्रोफाइल अपडेट करें' : 'Update Student Profile'}
            </button>
          </form>

          {/* Support Tickets (Add + Edit + Delete) */}
          <div className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-[#3B21A8]" />
              {isHi ? `सपोर्ट टिकट प्रबंधन (${tickets.length})` : `Support Tickets (${tickets.length})`}
            </h2>

            <form onSubmit={handleAddTicketSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={newTicketSubject}
                onChange={(e) => setNewTicketSubject(e.target.value)}
                placeholder="Ticket Subject"
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
              <input
                type="text"
                value={newTicketMessage}
                onChange={(e) => setNewTicketMessage(e.target.value)}
                placeholder="Resolution / Message"
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold text-white bg-[#3B21A8] rounded-xl cursor-pointer"
              >
                + Add Ticket
              </button>
            </form>

            {editingTicket && (
              <div className="p-4 bg-indigo-50/70 rounded-xl border border-indigo-200 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={editingTicket.subject}
                    onChange={(e) => setEditingTicket({ ...editingTicket, subject: e.target.value })}
                    className="px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg sm:col-span-2"
                  />
                  <select
                    value={editingTicket.status}
                    onChange={(e) =>
                      setEditingTicket({ ...editingTicket, status: e.target.value as 'Open' | 'Resolved' })
                    }
                    className="px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg"
                  >
                    <option value="Open">Open</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={editingTicket.message}
                  onChange={(e) => setEditingTicket({ ...editingTicket, message: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateTicket(editingTicket);
                      setEditingTicket(null);
                      notify(isHi ? 'टिकट अपडेट हो गया!' : 'Ticket updated!');
                    }}
                    className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 rounded-lg cursor-pointer"
                  >
                    Save Ticket
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingTicket(null)}
                    className="px-3 py-1.5 text-xs font-bold text-slate-600 bg-white rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="divide-y divide-slate-100">
              {tickets.map((t) => (
                <div key={t.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-mono text-[11px] font-bold text-[#3B21A8]">
                      {t.id} · {t.createdAt}
                    </span>
                    <p className="text-sm font-bold text-slate-900">{t.subject}</p>
                    <p className="text-xs text-slate-600">{t.message}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onToggleTicketStatus(t.id);
                        notify(isHi ? 'टिकट स्टेटस अपडेट हुआ' : 'Ticket status updated');
                      }}
                      className={`px-3 py-1 text-xs font-bold rounded-lg cursor-pointer ${
                        t.status === 'Resolved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {t.status}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingTicket(t)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-[#3B21A8] bg-indigo-50 rounded-lg cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteTicket(t.id);
                        notify(isHi ? 'टिकट हटाया गया' : 'Ticket deleted');
                      }}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 9. SECURITY */}
      {section === 'security' && (
        <div className="space-y-5">
          {/* Cross-Browser Co-Admin Authorization Manager */}
          <div className="bg-white rounded-2xl border border-indigo-100 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#3B21A8]" />
                  {isHi
                    ? 'अन्य ब्राउज़र / सह-एडमिन Google खाते की अनुमति (Co-Admin Access)'
                    : 'Authorize Another Browser / Co-Admin Google Account'}
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  {isHi
                    ? 'मुख्य Admin ईमेल के अलावा अगर आप किसी दूसरे ब्राउज़र में अलग Gmail से अपलोड करना चाहते हैं, तो उसका UID यहाँ जोड़ें।'
                    : 'Besides the primary Admin Gmail, authorize any second Google account UID here so it can upload from any browser.'}
                </p>
              </div>
              {firebaseUserUid && (
                <div className="text-[11px] bg-slate-100 px-3 py-1.5 rounded-lg font-mono text-slate-800">
                  Your UID: <span className="font-bold select-all">{firebaseUserUid}</span>
                </div>
              )}
            </div>

            {isPrimaryFirebaseAdmin && onAuthorizeCoAdmin ? (
              <div className="space-y-3">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!coAdminUid.trim()) return;
                    await onAuthorizeCoAdmin(coAdminUid.trim(), coAdminEmail.trim());
                    setCoAdminUid('');
                    setCoAdminEmail('');
                    notify(isHi ? 'नया Co-Admin जुड़ गया!' : 'Co-Admin authorized!');
                  }}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
                >
                  <input
                    type="text"
                    value={coAdminUid}
                    onChange={(e) => setCoAdminUid(e.target.value)}
                    placeholder={isHi ? 'दूसरे खाते का UID पेस्ट करें' : 'Paste Co-Admin Firebase UID'}
                    className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                  <input
                    type="email"
                    value={coAdminEmail}
                    onChange={(e) => setCoAdminEmail(e.target.value)}
                    placeholder={isHi ? 'Gmail (पहचान के लिए, वैकल्पिक)' : 'Email label (optional)'}
                    className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#28157A] rounded-xl cursor-pointer"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    {isHi ? 'Co-Admin जोड़ें' : 'Authorize UID'}
                  </button>
                </form>

                {authorizedCoAdmins.length > 0 && (
                  <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl">
                    {authorizedCoAdmins.map((a) => (
                      <div key={a.uid} className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate">{a.email || 'Co-Admin'}</p>
                          <p className="font-mono text-[11px] text-slate-500 truncate">{a.uid}</p>
                        </div>
                        {onRevokeCoAdmin && (
                          <button
                            type="button"
                            onClick={async () => {
                              await onRevokeCoAdmin(a.uid);
                              notify(isHi ? 'Co-Admin हटाया गया' : 'Co-Admin removed');
                            }}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-indigo-50 text-xs text-indigo-900">
                {isHi
                  ? 'सह-एडमिन जोड़ने के लिए मुख्य Admin Gmail से Google Sync कनेक्ट करें।'
                  : 'Connect with the primary Admin Gmail to manage Co-Admin access.'}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <form onSubmit={handleChangePassword} className="bg-white rounded-2xl border border-indigo-100 p-6 space-y-4">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#3B21A8]" />
                {isHi ? 'एडमिन पासवर्ड बदलें' : 'Change Admin Password'}
              </h2>

              {passError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                  {passError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {isHi ? 'वर्तमान पासवर्ड (Current Password)' : 'Current Password'}
                </label>
                <input
                  type="password"
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {isHi ? 'नया पासवर्ड (New Password)' : 'New Password'}
                </label>
                <input
                  type="password"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {isHi ? 'नए पासवर्ड की पुष्टि करें (Confirm Password)' : 'Confirm New Password'}
                </label>
                <input
                  type="password"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                {isHi ? 'पासवर्ड अपडेट करें' : 'Update Password'}
              </button>
            </form>

            <form onSubmit={handleInPanelRecoveryReset} className="bg-white rounded-2xl border border-indigo-100 p-6 space-y-4">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                {isHi ? 'रिकवरी पासवर्ड से रीसेट करें' : 'Reset via Master Recovery Key'}
              </h2>

              {secResetError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                  {secResetError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {isHi ? 'रिकवरी पासवर्ड (Recovery Password)' : 'Recovery Password'}
                </label>
                <input
                  type="password"
                  value={secRecoveryKey}
                  onChange={(e) => setSecRecoveryKey(e.target.value)}
                  placeholder={isHi ? 'रिकवरी पासवर्ड डालें' : 'Enter recovery password'}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {isHi ? 'नया एडमिन पासवर्ड' : 'New Admin Password'}
                </label>
                <input
                  type="password"
                  value={secResetPass}
                  onChange={(e) => setSecResetPass(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {isHi ? 'नया पासवर्ड कन्फर्म करें' : 'Confirm New Password'}
                </label>
                <input
                  type="password"
                  value={secResetConfirm}
                  onChange={(e) => setSecResetConfirm(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-amber-600 rounded-xl cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                {isHi ? 'रिकवरी से पासवर्ड रीसेट करें' : 'Reset via Recovery Key'}
              </button>
            </form>
          </div>
        </div>
      )}

      {(!isFirebaseAdmin || unsyncedLocalCount > 0 || Boolean(syncInlineError || cloudSyncWarning)) && (
        <div className="sticky bottom-3 z-30 mx-auto max-w-3xl rounded-2xl border-2 border-amber-300 bg-amber-50/95 backdrop-blur-sm shadow-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold text-amber-950">
              {!isFirebaseAdmin
                ? isHi
                  ? `⚠️ क्लाउड सिंक बंद है — बदलाव केवल इसी ब्राउज़र में हैं${unsyncedLocalCount > 0 ? ` (${unsyncedLocalCount} पेंडिंग)` : ''}`
                  : `⚠️ Cloud Sync offline — edits saved locally only${unsyncedLocalCount > 0 ? ` (${unsyncedLocalCount} pending)` : ''}`
                : syncInlineError || cloudSyncWarning
                  ? syncInlineError || cloudSyncWarning
                  : isHi
                    ? `${unsyncedLocalCount} लोकल बदलाव क्लाउड पर भेजना बाकी हैं`
                    : `${unsyncedLocalCount} local changes waiting to sync`}
            </p>
          </div>
          {!isFirebaseAdmin && onGoogleAdminSignIn ? (
            <button
              type="button"
              disabled={googleAuthBusy}
              onClick={handleTriggerGoogleSync}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-extrabold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl shadow-xs cursor-pointer whitespace-nowrap disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              {googleAuthBusy
                ? isHi
                  ? 'कनेक्ट हो रहा है...'
                  : 'Connecting...'
                : isHi
                  ? 'Google से Sync चालू करें'
                  : 'Connect Google Sync'}
            </button>
          ) : (
            onForceSyncToCloud && (
              <button
                type="button"
                disabled={forceSyncBusy}
                onClick={handleForcePushCloud}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-extrabold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" />
                {forceSyncBusy ? (isHi ? 'सिंक हो रहा है...' : 'Syncing...') : isHi ? 'अभी Sync करें' : 'Sync Now'}
              </button>
            )
          )}
        </div>
      )}

      <PaymentReceiptModal
        lang={lang}
        record={activeAdminReceipt}
        brandName={appConfig.brandName}
        helplinePhone={appConfig.helplinePhone}
        onClose={() => setActiveAdminReceipt(null)}
      />
    </div>
  );
};
