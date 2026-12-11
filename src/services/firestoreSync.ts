import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  AppConfig,
  Course,
  ExamResult,
  HeroCourseSlide,
  HomeworkItem,
  LiveSession,
  LoginUserRecord,
  ManagedUser,
  McqQuestion,
  NoticeItem,
  NotificationItem,
  OfflineExamResult,
  PaymentRecord,
  RecordedClass,
  StudyNote,
  SupportTicket,
  TestSeries,
  TopperPosterSlide,
} from '../types/academy';

export function safeId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = (raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 120);
  return cleaned || `${fallbackPrefix}-${Date.now()}`;
}

function clampStr(val: string | undefined, maxLen: number, fallback = ''): string {
  const s = (val ?? fallback).toString();
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}

function clampMediaUrl(val: string | undefined, maxLen = 890000): string | undefined {
  if (!val) return undefined;
  if (val.startsWith('blob:')) return undefined;
  return val.length <= maxLen ? val : undefined;
}

function stripUndefinedValue(val: unknown): unknown {
  if (val === undefined) return undefined;
  if (Array.isArray(val)) {
    return val
      .map((item) => stripUndefinedValue(item))
      .filter((item) => item !== undefined);
  }
  if (val !== null && typeof val === 'object') {
    const proto = Object.getPrototypeOf(val);
    // Preserve Firestore FieldValue sentinels (e.g. serverTimestamp()) and non-plain objects
    if (proto !== Object.prototype && proto !== null) {
      return val;
    }
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) {
        const cleaned = stripUndefinedValue(v);
        if (cleaned !== undefined) out[k] = cleaned;
      }
    }
    return out;
  }
  return val;
}

function omitUndefined<T extends Record<string, unknown>>(obj: T): T {
  return stripUndefinedValue(obj) as T;
}

export function serializeAppSettings(cfg: AppConfig) {
  return omitUndefined({
    brandName: clampStr(cfg.brandName, 120, 'GYAN DHARA'),
    brandSubtitle: clampStr(cfg.brandSubtitle, 160, ''),
    heroHeadline: clampStr(cfg.heroHeadline, 240, 'GYAN DHARA'),
    heroSubtitleHi: clampStr(cfg.heroSubtitleHi, 400, ''),
    heroSubtitleEn: clampStr(cfg.heroSubtitleEn, 400, ''),
    helplinePhone: clampStr(cfg.helplinePhone, 40, ''),
    whatsappNumber: clampStr(cfg.whatsappNumber, 40, ''),
    supportEmail: clampStr(cfg.supportEmail, 160, ''),
    premiumPlanPrice: Math.max(0, Math.min(1000000, Number(cfg.premiumPlanPrice) || 0)),
    upiId: cfg.upiId !== undefined ? clampStr(cfg.upiId, 120, '') : undefined,
    homeTopBannerMode: cfg.homeTopBannerMode === 'result' ? 'result' : 'course',
    categories: (cfg.categories || ['Class 10']).slice(0, 50).map((c) => clampStr(c, 240)),
    isPublic: true,
    updatedAt: serverTimestamp(),
  });
}

export function serializeHeroSlide(s: HeroCourseSlide, order: number) {
  const id = safeId(s.id, 'slide');
  return omitUndefined({
    id,
    order,
    badgeHi: clampStr(s.badgeHi, 120),
    badgeEn: clampStr(s.badgeEn, 120),
    titleHi: clampStr(s.titleHi, 240, 'Course'),
    titleEn: clampStr(s.titleEn, 240, 'Course'),
    subtitleHi: clampStr(s.subtitleHi, 400),
    subtitleEn: clampStr(s.subtitleEn, 400),
    ctaLabelHi: clampStr(s.ctaLabelHi, 80, 'Join'),
    ctaLabelEn: clampStr(s.ctaLabelEn, 80, 'Join'),
    targetCourseId: clampStr(s.targetCourseId, 128),
    targetRoute: clampStr(s.targetRoute, 40, 'courses'),
    imageUrl: clampMediaUrl(s.imageUrl) ?? '',
    isPublic: true,
    updatedAt: serverTimestamp(),
  });
}

export function serializeTopperPoster(p: TopperPosterSlide, order: number) {
  const id = safeId(p.id, 'poster');
  return omitUndefined({
    id,
    order,
    rankLabel: clampStr(p.rankLabel, 120),
    studentName: clampStr(p.studentName, 160),
    marksLabel: clampStr(p.marksLabel, 80),
    examCategory: clampStr(p.examCategory, 120),
    imageUrl: clampMediaUrl(p.imageUrl) ?? '',
    imageFileName: p.imageFileName ? clampStr(p.imageFileName, 260) : undefined,
    showCaptionOverlay: Boolean(p.showCaptionOverlay),
    isPublic: true,
    updatedAt: serverTimestamp(),
  });
}

export function serializeOfflineResult(r: OfflineExamResult, order: number) {
  const id = safeId(r.id, 'offres');
  let ansUrl = clampMediaUrl(r.answerPaperUrl, 450000);
  let pdfUrl = clampMediaUrl(r.pdfUrl, 850000);
  let photoUrl = clampMediaUrl(r.photoUrl, 450000);

  // Ensure combined media fields fit safely inside Firestore's 1 MiB document limit
  let totalMediaLen = (ansUrl?.length || 0) + (pdfUrl?.length || 0) + (photoUrl?.length || 0);
  if (totalMediaLen > 860000 && pdfUrl && (ansUrl || photoUrl)) {
    pdfUrl = undefined;
    totalMediaLen = (ansUrl?.length || 0) + (photoUrl?.length || 0);
  }
  if (totalMediaLen > 860000 && ansUrl && photoUrl) {
    photoUrl = undefined;
  }

  return omitUndefined({
    id,
    studentName: r.studentName ? clampStr(r.studentName, 160) : undefined,
    rollNumber: r.rollNumber ? clampStr(r.rollNumber, 80) : undefined,
    fatherName: r.fatherName ? clampStr(r.fatherName, 160) : undefined,
    division: r.division ? clampStr(r.division, 80) : undefined,
    subjectMarks: Array.isArray(r.subjectMarks)
      ? r.subjectMarks.slice(0, 20).map((m) => ({
          subject: clampStr(m.subject, 100, 'Subject'),
          objectiveMarks: Number(m.objectiveMarks) || 0,
          subjectiveMarks: Number(m.subjectiveMarks) || 0,
          maxObjective: Number(m.maxObjective ?? 50),
          maxSubjective: Number(m.maxSubjective ?? 50),
        }))
      : undefined,
    answerPaperUrl: ansUrl,
    answerPaperFileName: ansUrl && r.answerPaperFileName ? clampStr(r.answerPaperFileName, 260) : undefined,
    answerPaperType: ansUrl ? (r.answerPaperType === 'pdf' ? 'pdf' : 'image') : undefined,
    titleHi: clampStr(r.titleHi, 240, 'Result'),
    titleEn: clampStr(r.titleEn, 240, 'Result'),
    examCategory: clampStr(r.examCategory, 100, 'Class 10'),
    examDate: clampStr(r.examDate, 80, 'Today'),
    batchOrCenter: r.batchOrCenter ? clampStr(r.batchOrCenter, 160) : undefined,
    description: r.description ? clampStr(r.description, 1000) : undefined,
    pdfUrl,
    pdfFileName: pdfUrl && r.pdfFileName ? clampStr(r.pdfFileName, 260) : undefined,
    photoUrl,
    photoFileName: photoUrl && r.photoFileName ? clampStr(r.photoFileName, 260) : undefined,
    uploadedBy: r.uploadedBy ? clampStr(r.uploadedBy, 120) : undefined,
    uploadedAt: clampStr(r.uploadedAt, 80, 'Today'),
    order,
    isPublic: true,
    updatedAt: serverTimestamp(),
  });
}

export function serializeCourse(c: Course, order: number) {
  const id = safeId(c.id, 'crs');
  return omitUndefined({
    id,
    titleHi: clampStr(c.titleHi, 240, 'Course'),
    titleEn: clampStr(c.titleEn, 240, 'Course'),
    subtitleHi: clampStr(c.subtitleHi, 400),
    subtitleEn: clampStr(c.subtitleEn, 400),
    examCategory: clampStr(c.examCategory, 100, 'Class 10'),
    instructor: clampStr(c.instructor, 120, 'Faculty'),
    duration: clampStr(c.duration, 80, '10 Months'),
    lecturesCount: Number(c.lecturesCount) || 0,
    testsCount: Number(c.testsCount) || 0,
    feeInr: Number(c.feeInr) || 0,
    originalFeeInr: Number(c.originalFeeInr) || 0,
    enrolled: Boolean(c.enrolled),
    startDate: clampStr(c.startDate, 80),
    medium: clampStr(c.medium, 80),
    accentColor: clampStr(c.accentColor, 40),
    syllabusHighlights: (c.syllabusHighlights || []).slice(0, 30).map((s) => clampStr(s, 240)),
    order,
    isPublic: true,
    updatedAt: serverTimestamp(),
  });
}

export function serializeRecordedClass(c: RecordedClass, order: number) {
  const id = safeId(c.id, 'cls');
  return omitUndefined({
    id,
    titleHi: clampStr(c.titleHi, 240, 'Class'),
    titleEn: clampStr(c.titleEn, 240, 'Class'),
    courseCategory: clampStr(c.courseCategory, 100, 'Class 10'),
    subject: clampStr(c.subject, 100, 'General'),
    instructor: clampStr(c.instructor, 120, 'Faculty'),
    durationLabel: clampStr(c.durationLabel, 40, '30:00'),
    durationMins: Number(c.durationMins) || 30,
    uploadDate: clampStr(c.uploadDate, 80, 'Today'),
    watchedPercent: Number(c.watchedPercent) || 0,
    bookmarked: Boolean(c.bookmarked),
    summaryPoints: (c.summaryPoints || []).slice(0, 20).map((s) => clampStr(s, 240)),
    videoUrl: clampMediaUrl(c.videoUrl),
    videoFileName: c.videoFileName ? clampStr(c.videoFileName, 260) : undefined,
    thumbnailUrl: clampMediaUrl(c.thumbnailUrl),
    description: c.description ? clampStr(c.description, 1500) : undefined,
    order,
    isPublic: true,
    updatedAt: serverTimestamp(),
  });
}

export function serializeStudyNote(n: StudyNote, order: number) {
  const id = safeId(n.id, 'note');
  const fileUrl = clampMediaUrl(n.fileUrl);
  return omitUndefined({
    id,
    titleHi: clampStr(n.titleHi, 240, 'Note'),
    titleEn: clampStr(n.titleEn, 240, 'Note'),
    subject: clampStr(n.subject, 100, 'General'),
    noteType: n.noteType === 'Notes' || n.noteType === 'PYQ' ? n.noteType : 'PDF',
    examCategory: clampStr(n.examCategory, 100, 'Class 10'),
    pages: Number(n.pages) || 1,
    sizeMb: clampStr(n.sizeMb, 40, '1 MB'),
    updatedAtLabel: clampStr(n.updatedAt, 80, 'Today'),
    author: clampStr(n.author, 120, 'Faculty'),
    previewText: clampStr(n.previewText, 2000),
    fileUrl,
    fileName: fileUrl && n.fileName ? clampStr(n.fileName, 260) : undefined,
    order,
    isPublic: true,
    updatedAt: serverTimestamp(),
  });
}

export function deserializeStudyNote(raw: Record<string, unknown>): StudyNote {
  return {
    id: String(raw.id || ''),
    titleHi: String(raw.titleHi || ''),
    titleEn: String(raw.titleEn || ''),
    subject: String(raw.subject || ''),
    noteType: (raw.noteType as StudyNote['noteType']) || 'PDF',
    examCategory: String(raw.examCategory || 'Class 10'),
    pages: Number(raw.pages || 1),
    sizeMb: String(raw.sizeMb || '1 MB'),
    updatedAt: String(raw.updatedAtLabel || 'Today'),
    author: String(raw.author || ''),
    previewText: String(raw.previewText || ''),
    fileUrl: typeof raw.fileUrl === 'string' && raw.fileUrl ? raw.fileUrl : undefined,
    fileName: typeof raw.fileName === 'string' && raw.fileName ? raw.fileName : undefined,
  };
}

export function serializeLiveSession(s: LiveSession, order: number) {
  const id = safeId(s.id, 'live');
  return omitUndefined({
    id,
    titleHi: clampStr(s.titleHi, 240, 'Live Class'),
    titleEn: clampStr(s.titleEn, 240, 'Live Class'),
    instructor: clampStr(s.instructor, 120, 'Faculty'),
    subject: clampStr(s.subject, 100, 'General'),
    examCategory: clampStr(s.examCategory, 100, 'Class 10'),
    timeSlot: clampStr(s.timeSlot, 80, '07:00 PM'),
    dateLabel: clampStr(s.dateLabel, 80, 'Today'),
    status: s.status === 'live' || s.status === 'completed' ? s.status : 'upcoming',
    viewersCount: s.viewersCount !== undefined ? Number(s.viewersCount) || 0 : undefined,
    reminderSet: Boolean(s.reminderSet),
    streamUrl: s.streamUrl ? clampStr(s.streamUrl, 1000) : undefined,
    order,
    isPublic: true,
    updatedAt: serverTimestamp(),
  });
}

export function serializeTestSeries(t: TestSeries, order: number) {
  const id = safeId(t.id, 'test');
  return omitUndefined({
    id,
    titleHi: clampStr(t.titleHi, 240, 'Test'),
    titleEn: clampStr(t.titleEn, 240, 'Test'),
    subtitleHi: clampStr(t.subtitleHi, 400),
    subtitleEn: clampStr(t.subtitleEn, 400),
    testType: clampStr(t.testType, 80, 'Mock Test'),
    examCategory: clampStr(t.examCategory, 100, 'Class 10'),
    durationMins: Number(t.durationMins) || 30,
    totalMarks: Number(t.totalMarks) || 100,
    negativeMarking: clampStr(t.negativeMarking, 80),
    questions: (t.questions || []).slice(0, 100).map((q, qIdx) =>
      omitUndefined({
        id: safeId(q.id, `tq-${qIdx}`),
        questionHi: clampStr(q.questionHi, 1000, 'Question'),
        questionEn: clampStr(q.questionEn, 1000, 'Question'),
        options: (q.options || []).slice(0, 6).map((opt) => ({
          hi: clampStr(opt?.hi, 300),
          en: clampStr(opt?.en, 300),
        })),
        correctIndex: Number(q.correctIndex) || 0,
        explanationHi: clampStr(q.explanationHi, 1200),
        explanationEn: clampStr(q.explanationEn, 1200),
        subject: clampStr(q.subject, 100, 'General'),
        examCategory: q.examCategory ? clampStr(q.examCategory, 100) : undefined,
        quizDate: q.quizDate ? clampStr(q.quizDate, 40) : undefined,
        difficulty:
          q.difficulty === 'Easy' || q.difficulty === 'Medium' || q.difficulty === 'Hard'
            ? q.difficulty
            : undefined,
      })
    ),
    order,
    isPublic: true,
    updatedAt: serverTimestamp(),
  });
}

export function serializeMcqQuestion(q: McqQuestion, order: number) {
  const id = safeId(q.id, 'q');
  const diff: 'Easy' | 'Medium' | 'Hard' | undefined =
    q.difficulty === 'Easy' || q.difficulty === 'Medium' || q.difficulty === 'Hard'
      ? q.difficulty
      : undefined;
  return omitUndefined({
    id,
    questionHi: clampStr(q.questionHi, 1000, 'Question'),
    questionEn: clampStr(q.questionEn, 1000, 'Question'),
    options: (q.options || []).slice(0, 6),
    correctIndex: Number(q.correctIndex) || 0,
    explanationHi: clampStr(q.explanationHi, 1200),
    explanationEn: clampStr(q.explanationEn, 1200),
    subject: clampStr(q.subject, 100, 'General'),
    examCategory: q.examCategory ? clampStr(q.examCategory, 100) : undefined,
    quizDate: q.quizDate ? clampStr(q.quizDate, 40) : undefined,
    difficulty: diff,
    order,
    isPublic: true,
    updatedAt: serverTimestamp(),
  });
}

export function serializeHomeworkItem(hw: HomeworkItem, order: number) {
  const id = safeId(hw.id, 'hw');
  return omitUndefined({
    id,
    itemType: hw.itemType === 'Assignment' ? 'Assignment' : 'Homework',
    titleHi: clampStr(hw.titleHi, 240, 'Homework'),
    titleEn: clampStr(hw.titleEn, 240, 'Homework'),
    subject: clampStr(hw.subject, 100, 'General'),
    instructor: clampStr(hw.instructor, 120, 'Faculty'),
    dueDate: clampStr(hw.dueDate, 80, 'Soon'),
    status: hw.status === 'submitted' || hw.status === 'graded' ? hw.status : 'pending',
    submissionText: hw.submissionText ? clampStr(hw.submissionText, 4000) : undefined,
    attachedFileName: hw.attachedFileName ? clampStr(hw.attachedFileName, 260) : undefined,
    gradeNote: hw.gradeNote ? clampStr(hw.gradeNote, 500) : undefined,
    marks: hw.marks ? clampStr(hw.marks, 60) : undefined,
    order,
    isPublic: true,
    updatedAt: serverTimestamp(),
  });
}

export function serializeNoticeItem(n: NoticeItem, order: number) {
  const id = safeId(n.id, 'not');
  const allowedCats: NoticeItem['category'][] = ['Exam Alert', 'Batch Schedule', 'Scholarship', 'Holiday'];
  return omitUndefined({
    id,
    titleHi: clampStr(n.titleHi, 240, 'Notice'),
    titleEn: clampStr(n.titleEn, 240, 'Notice'),
    category: allowedCats.includes(n.category) ? n.category : 'Exam Alert',
    date: clampStr(n.date, 80, 'Today'),
    pinned: Boolean(n.pinned),
    bodyHi: clampStr(n.bodyHi, 3000),
    bodyEn: clampStr(n.bodyEn, 3000),
    order,
    isPublic: true,
    updatedAt: serverTimestamp(),
  });
}

export function serializeNotificationItem(nf: NotificationItem, order: number) {
  const id = safeId(nf.id, 'notif');
  const allowedCats: NotificationItem['category'][] = ['Class', 'Test', 'Fee', 'Notice'];
  return omitUndefined({
    id,
    titleHi: clampStr(nf.titleHi, 300, 'Alert'),
    titleEn: clampStr(nf.titleEn, 300, 'Alert'),
    timeAgo: clampStr(nf.timeAgo, 80, 'Just now'),
    category: allowedCats.includes(nf.category) ? nf.category : 'Notice',
    read: Boolean(nf.read),
    targetRoute: clampStr(nf.targetRoute, 40, 'index'),
    order,
    isPublic: true,
    updatedAt: serverTimestamp(),
  });
}

export function serializeExamResult(r: ExamResult, order: number, ownerUid?: string) {
  const id = safeId(r.id, 'res');
  return omitUndefined({
    id,
    testId: clampStr(r.testId, 128, 'test-1'),
    testTitle: clampStr(r.testTitle, 240, 'Test Result'),
    date: clampStr(r.date, 80, 'Today'),
    score: Number(r.score) || 0,
    totalMarks: Number(r.totalMarks) || 100,
    correctCount: Number(r.correctCount) || 0,
    wrongCount: Number(r.wrongCount) || 0,
    skippedCount: Number(r.skippedCount) || 0,
    rank: Number(r.rank) || 1,
    totalParticipants: Number(r.totalParticipants) || 1,
    accuracyPercent: Number(r.accuracyPercent) || 0,
    subjectBreakdown: (r.subjectBreakdown || []).slice(0, 20),
    ownerUid: ownerUid ? clampStr(ownerUid, 128) : undefined,
    order,
    isPublic: true,
    updatedAt: serverTimestamp(),
  });
}

export function serializeManagedUser(u: ManagedUser, order: number) {
  const id = safeId(u.id, 'u');
  return omitUndefined({
    id,
    rollNumber: clampStr(u.rollNumber, 80, 'GD000'),
    name: clampStr(u.name, 160, 'User'),
    role: u.role === 'Teacher' ? 'Teacher' : 'Student',
    batch: clampStr(u.batch, 160, 'Class 10'),
    feeStatus: u.feeStatus === 'Pending' ? 'Pending' : 'Paid',
    active: Boolean(u.active),
    order,
    updatedAt: serverTimestamp(),
  });
}

export function serializeLoginUser(u: LoginUserRecord) {
  const id = safeId(u.id, 'lusr');
  const photoUrl = clampMediaUrl(u.photoUrl, 440000);
  return omitUndefined({
    id,
    uid: u.uid ? clampStr(u.uid, 128) : undefined,
    name: clampStr(u.name, 160, 'Student').trim() || 'Student',
    email: clampStr(u.email, 160),
    phone: clampStr(u.phone, 40),
    role: u.role === 'admin' || u.role === 'teacher' ? u.role : 'student',
    loginMethod:
      u.loginMethod === 'google' || u.loginMethod === 'whatsapp' ? u.loginMethod : 'account',
    photoUrl,
    batch: u.batch ? clampStr(u.batch, 160) : undefined,
    rollNumber: u.rollNumber ? clampStr(u.rollNumber, 80) : undefined,
    status: u.status === 'blocked' ? 'blocked' : 'active',
    blockedReason: u.blockedReason ? clampStr(u.blockedReason, 300) : undefined,
    firstLoginAt: clampStr(u.firstLoginAt, 80, new Date().toISOString()),
    lastLoginAt: clampStr(u.lastLoginAt, 80, new Date().toISOString()),
    loginCount: Math.max(1, Math.min(1000000, Number(u.loginCount) || 1)),
    deviceHint: u.deviceHint ? clampStr(u.deviceHint, 160) : undefined,
    updatedAt: serverTimestamp(),
  });
}

export function deserializeLoginUser(raw: Record<string, unknown>): LoginUserRecord {
  const roleRaw = raw.role;
  const methodRaw = raw.loginMethod;
  return {
    id: String(raw.id || ''),
    uid: typeof raw.uid === 'string' && raw.uid ? raw.uid : undefined,
    name: String(raw.name || 'Student'),
    email: String(raw.email || ''),
    phone: String(raw.phone || ''),
    role: roleRaw === 'admin' || roleRaw === 'teacher' ? roleRaw : 'student',
    loginMethod:
      methodRaw === 'google' || methodRaw === 'whatsapp' ? methodRaw : 'account',
    photoUrl: typeof raw.photoUrl === 'string' && raw.photoUrl ? raw.photoUrl : undefined,
    batch: typeof raw.batch === 'string' && raw.batch ? raw.batch : undefined,
    rollNumber: typeof raw.rollNumber === 'string' && raw.rollNumber ? raw.rollNumber : undefined,
    status: raw.status === 'blocked' ? 'blocked' : 'active',
    blockedReason:
      typeof raw.blockedReason === 'string' && raw.blockedReason ? raw.blockedReason : undefined,
    firstLoginAt: String(raw.firstLoginAt || new Date().toISOString()),
    lastLoginAt: String(raw.lastLoginAt || new Date().toISOString()),
    loginCount: Math.max(1, Number(raw.loginCount || 1)),
    deviceHint: typeof raw.deviceHint === 'string' && raw.deviceHint ? raw.deviceHint : undefined,
  };
}

export function serializeBlockedIdentity(id: string, reason?: string) {
  return omitUndefined({
    id: safeId(id, 'blk'),
    blocked: true,
    reason: reason ? clampStr(reason, 300) : undefined,
    updatedAt: serverTimestamp(),
  });
}

export function serializePaymentRecord(p: PaymentRecord, order: number, ownerUid?: string) {
  const id = safeId(p.id, 'pay');
  const allowedMethods: PaymentRecord['paymentMethod'][] = ['UPI', 'Card', 'Netbanking', 'Cash / Offline'];
  const allowedStatus: PaymentRecord['status'][] = ['Paid', 'Pending', 'Refunded'];
  return omitUndefined({
    id,
    transactionId: clampStr(p.transactionId, 120, `TXN-${id}`),
    receiptNo: clampStr(p.receiptNo, 120, `REC-${id}`),
    studentName: clampStr(p.studentName, 160, 'Student'),
    rollNumber: clampStr(p.rollNumber, 80, 'GD000'),
    studentPhone: p.studentPhone ? clampStr(p.studentPhone, 40) : undefined,
    courseId: clampStr(p.courseId, 128, 'crs-class-10'),
    courseTitle: clampStr(p.courseTitle, 240, 'Course'),
    examCategory: clampStr(p.examCategory, 100, 'Class 10'),
    amountInr: Number(p.amountInr) || 0,
    paymentMethod: allowedMethods.includes(p.paymentMethod) ? p.paymentMethod : 'UPI',
    paymentAccountHint: p.paymentAccountHint ? clampStr(p.paymentAccountHint, 120) : undefined,
    paidAt: clampStr(p.paidAt, 80, 'Today'),
    status: allowedStatus.includes(p.status) ? p.status : 'Paid',
    notes: p.notes ? clampStr(p.notes, 500) : undefined,
    ownerUid: ownerUid ? clampStr(ownerUid, 128) : undefined,
    order,
    updatedAt: serverTimestamp(),
  });
}

export function serializeSupportTicket(t: SupportTicket, order: number, ownerUid?: string) {
  const id = safeId(t.id, 'tkt');
  const cleanMsg = clampStr(t.message, 3000, 'Support query').trim() || 'Support query';
  return omitUndefined({
    id,
    subject: clampStr(t.subject, 240, 'Support').trim() || 'Support',
    category: clampStr(t.category, 100, 'General').trim() || 'General',
    message: cleanMsg,
    createdAt: clampStr(t.createdAt, 80, 'Today'),
    status: t.status === 'Resolved' ? 'Resolved' : 'Open',
    ownerUid: ownerUid ? clampStr(ownerUid, 128) : undefined,
    order,
    updatedAt: serverTimestamp(),
  });
}

export async function cloudUpsertDoc(
  collectionName: string,
  docId: string,
  payload: Record<string, unknown>
): Promise<void> {
  const id = safeId(docId);
  try {
    await setDoc(doc(db, collectionName, id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${collectionName}/${id}`);
  }
}

export async function cloudDeleteDoc(collectionName: string, docId: string): Promise<void> {
  const id = safeId(docId);
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${id}`);
  }
}

export async function cloudAddMcqBatch(items: McqQuestion[]): Promise<void> {
  if (items.length === 0) return;
  const baseOrder = -Date.now();
  const CHUNK_SIZE = 350;
  for (let i = 0; i < items.length; i += CHUNK_SIZE) {
    const chunk = items.slice(i, i + CHUNK_SIZE);
    const batch = writeBatch(db);
    chunk.forEach((item, idx) => {
      const payload = serializeMcqQuestion(item, baseOrder + i + idx);
      batch.set(doc(db, 'quiz_questions', payload.id), payload);
    });
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'quiz_questions/batch');
    }
  }
}

export interface FullAcademyDataset {
  appConfig: AppConfig;
  heroSlides: HeroCourseSlide[];
  topperPosters: TopperPosterSlide[];
  offlineResults: OfflineExamResult[];
  courses: Course[];
  classes: RecordedClass[];
  notes: StudyNote[];
  liveSessions: LiveSession[];
  tests: TestSeries[];
  quizQuestions: McqQuestion[];
  homework: HomeworkItem[];
  notices: NoticeItem[];
  notifications: NotificationItem[];
  results: ExamResult[];
  managedUsers: ManagedUser[];
  payments: PaymentRecord[];
  tickets: SupportTicket[];
}

export async function cloudReplaceCollection<T>(
  collectionName: string,
  items: T[],
  serializer: (item: T, order: number) => Record<string, unknown> & { id: string }
): Promise<void> {
  try {
    const existingSnap = await getDocs(
      query(collection(db, collectionName), where('isPublic', '==', true))
    );
    const batch = writeBatch(db);
    const keepIds = new Set<string>();
    items.forEach((item, idx) => {
      const serialized = serializer(item, idx);
      keepIds.add(serialized.id);
      batch.set(doc(db, collectionName, serialized.id), serialized);
    });
    existingSnap.forEach((d) => {
      if (!keepIds.has(d.id)) {
        batch.delete(d.ref);
      }
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, collectionName);
  }
}

export async function pushFullDatasetToCloud(data: FullAcademyDataset): Promise<void> {
  const writes: Array<{ col: string; id: string; payload: Record<string, unknown> }> = [
    { col: 'academy_settings', id: 'main', payload: serializeAppSettings(data.appConfig) },
  ];

  const append = <T>(
    col: string,
    arr: T[],
    fn: (item: T, order: number) => Record<string, unknown> & { id: string }
  ) => {
    arr.forEach((item, idx) => {
      const payload = fn(item, idx);
      writes.push({ col, id: payload.id, payload });
    });
  };

  append('hero_slides', data.heroSlides, serializeHeroSlide);
  append('topper_posters', data.topperPosters, serializeTopperPoster);
  append('offline_results', data.offlineResults, serializeOfflineResult);
  append('courses', data.courses, serializeCourse);
  append('classes', data.classes, serializeRecordedClass);
  append('notes', data.notes, serializeStudyNote);
  append('live_sessions', data.liveSessions, serializeLiveSession);
  append('tests', data.tests, serializeTestSeries);
  append('quiz_questions', data.quizQuestions, serializeMcqQuestion);
  append('homework', data.homework, serializeHomeworkItem);
  append('notices', data.notices, serializeNoticeItem);
  append('notifications', data.notifications, serializeNotificationItem);
  append('exam_results', data.results, serializeExamResult);
  append('managed_users', data.managedUsers, serializeManagedUser);
  append('payments', data.payments, serializePaymentRecord);
  append('tickets', data.tickets, serializeSupportTicket);

  const CHUNK_SIZE = 350;
  for (let i = 0; i < writes.length; i += CHUNK_SIZE) {
    const chunk = writes.slice(i, i + CHUNK_SIZE);
    const batch = writeBatch(db);
    for (const op of chunk) {
      batch.set(doc(db, op.col, op.id), op.payload);
    }
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
    }
  }
}
