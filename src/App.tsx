/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { OfflineResultViewerModal } from './components/OfflineResultModals';
import { PortalLayout } from './components/PortalLayout';
import {
  auth,
  db,
  googleProvider,
  isPrimaryAdminEmail,
  PRIMARY_ADMIN_EMAIL,
  PRIMARY_ADMIN_EMAILS,
} from './firebase';
import {
  cloudAddMcqBatch,
  cloudDeleteDoc,
  cloudReplaceCollection,
  cloudUpsertDoc,
  deserializeLoginUser,
  deserializeStudyNote,
  pushFullDatasetToCloud,
  safeId,
  serializeAppSettings,
  serializeBlockedIdentity,
  serializeCourse,
  serializeExamResult,
  serializeHeroSlide,
  serializeHomeworkItem,
  serializeLiveSession,
  serializeLoginUser,
  serializeManagedUser,
  serializeMcqQuestion,
  serializeNoticeItem,
  serializeNotificationItem,
  serializeOfflineResult,
  serializePaymentRecord,
  serializeRecordedClass,
  serializeStudyNote,
  serializeSupportTicket,
  serializeTestSeries,
  serializeTopperPoster,
} from './services/firestoreSync';
import { parseSharedUrlParams } from './utils/resultShare';
import {
  INITIAL_APP_CONFIG,
  INITIAL_CLASSES,
  INITIAL_COURSES,
  INITIAL_HERO_SLIDES,
  INITIAL_HOMEWORK,
  INITIAL_LIVE_SESSIONS,
  INITIAL_MANAGED_USERS,
  INITIAL_NOTICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_NOTES,
  INITIAL_OFFLINE_RESULTS,
  INITIAL_PAYMENTS,
  INITIAL_PROFILE,
  INITIAL_RESULTS,
  INITIAL_TESTS,
  INITIAL_TICKETS,
  INITIAL_TOPPER_POSTERS,
  TEST_QUESTIONS,
} from './data/academyData';
import { AdminPage } from './pages/AdminPage';
import { AuthPages } from './pages/AuthPages';
import { ClassesPage } from './pages/ClassesPage';
import { CoursesPage } from './pages/CoursesPage';
import { DailyQuizPage } from './pages/DailyQuizPage';
import { DashboardPage } from './pages/DashboardPage';
import { HomePage } from './pages/HomePage';
import { HomeworkPage } from './pages/HomeworkPage';
import { LiveClassesPage } from './pages/LiveClassesPage';
import { NotesPage } from './pages/NotesPage';
import { NoticePage } from './pages/NoticePage';
import { NotificationsPage } from './pages/NotificationsPage';
import { OnlineTestPage } from './pages/OnlineTestPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProgressPage } from './pages/ProgressPage';
import { ResultPage } from './pages/ResultPage';
import { SearchPage } from './pages/SearchPage';
import { SubscriptionPage } from './pages/SubscriptionPage';
import { SupportPage } from './pages/SupportPage';
import { TeacherPage } from './pages/TeacherPage';
import {
  AppConfig,
  AuthSession,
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
  UserRole,
} from './types/academy';
import {
  buildBlockedIdentityKeys,
  getDeviceHint,
  isSameLoginUser,
  removeRegisteredAccount,
  updateRegisteredAccountPhoto,
} from './utils/userDirectory';

const APP_DATA_STORAGE_KEY = 'gd_app_data_v1';
const AUTH_SESSION_STORAGE_KEY = 'gd_auth_session_v1';
const LOGIN_USERS_STORAGE_KEY = 'gd_login_users_v1';

function loadSavedLoginUsers(): LoginUserRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LOGIN_USERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LoginUserRecord[]) : [];
  } catch {
    return [];
  }
}

const DEFAULT_AUTH_SESSION: AuthSession = {
  isLoggedIn: false,
  method: 'guest',
  role: 'student',
  name: INITIAL_PROFILE.name,
  email: INITIAL_PROFILE.email,
};

function loadSavedAuthSession(): AuthSession {
  if (typeof window === 'undefined') return DEFAULT_AUTH_SESSION;
  try {
    const raw = localStorage.getItem(AUTH_SESSION_STORAGE_KEY);
    if (!raw) return DEFAULT_AUTH_SESSION;
    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    return { ...DEFAULT_AUTH_SESSION, ...parsed, isLoggedIn: Boolean(parsed.isLoggedIn) };
  } catch {
    return DEFAULT_AUTH_SESSION;
  }
}

interface PersistedAppData {
  appConfig: AppConfig;
  heroSlides: HeroCourseSlide[];
  topperPosters: TopperPosterSlide[];
  profile: StudentProfile;
  managedUsers: ManagedUser[];
  courses: Course[];
  classes: RecordedClass[];
  notes: StudyNote[];
  liveSessions: LiveSession[];
  tests: TestSeries[];
  quizQuestions: McqQuestion[];
  results: ExamResult[];
  offlineResults: OfflineExamResult[];
  payments: PaymentRecord[];
  homework: HomeworkItem[];
  notices: NoticeItem[];
  notifications: NotificationItem[];
  tickets: SupportTicket[];
}

function loadSavedData(): Partial<PersistedAppData> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(APP_DATA_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedAppData>;
  } catch {
    return {};
  }
}

export default function App() {
  const [saved] = useState<Partial<PersistedAppData>>(() => loadSavedData());
  const [sharedParams] = useState(() => parseSharedUrlParams());

  const [route, setRoute] = useState<PageRoute>(() =>
    sharedParams.page === 'result' ? 'result' : 'index'
  );
  const [sharedResultCategory] = useState<string | undefined>(sharedParams.cat);
  const [sharedViewerDismissed, setSharedViewerDismissed] = useState(false);
  const [lang, setLang] = useState<LanguageMode>('hi');
  const [authSession, setAuthSession] = useState<AuthSession>(() => loadSavedAuthSession());
  const [role, setRole] = useState<UserRole>(() =>
    loadSavedAuthSession().isLoggedIn ? loadSavedAuthSession().role : 'student'
  );
  const [adminUnlocked, setAdminUnlocked] = useState(false);

  const [appConfig, setAppConfig] = useState<AppConfig>(() => ({
    ...INITIAL_APP_CONFIG,
    ...(saved.appConfig ?? {}),
    brandSubtitle:
      saved.appConfig?.brandSubtitle === 'STUDY POINT'
        ? ''
        : (saved.appConfig?.brandSubtitle ?? ''),
    categories: saved.appConfig?.categories?.length
      ? Array.from(new Set([...INITIAL_APP_CONFIG.categories, ...saved.appConfig.categories]))
      : INITIAL_APP_CONFIG.categories,
  }));
  const [heroSlides, setHeroSlides] = useState<HeroCourseSlide[]>(
    saved.heroSlides?.length ? saved.heroSlides : INITIAL_HERO_SLIDES
  );
  const [topperPosters, setTopperPosters] = useState<TopperPosterSlide[]>(
    saved.topperPosters?.length ? saved.topperPosters : INITIAL_TOPPER_POSTERS
  );
  const [profile, setProfile] = useState<StudentProfile>(saved.profile ?? INITIAL_PROFILE);
  const [managedUsers, setManagedUsers] = useState<ManagedUser[]>(
    saved.managedUsers ?? INITIAL_MANAGED_USERS
  );
  const [courses, setCourses] = useState<Course[]>(saved.courses ?? INITIAL_COURSES);
  const [classes, setClasses] = useState<RecordedClass[]>(saved.classes ?? INITIAL_CLASSES);
  const [notes, setNotes] = useState<StudyNote[]>(saved.notes ?? INITIAL_NOTES);
  const [liveSessions, setLiveSessions] = useState<LiveSession[]>(
    saved.liveSessions ?? INITIAL_LIVE_SESSIONS
  );
  const [tests, setTests] = useState<TestSeries[]>(saved.tests ?? INITIAL_TESTS);
  const [quizQuestions, setQuizQuestions] = useState<McqQuestion[]>(
    saved.quizQuestions ?? TEST_QUESTIONS
  );
  const [results, setResults] = useState<ExamResult[]>(saved.results ?? INITIAL_RESULTS);
  const [offlineResults, setOfflineResults] = useState<OfflineExamResult[]>(() => {
    const savedList = saved.offlineResults;
    if (!savedList || savedList.length === 0) return INITIAL_OFFLINE_RESULTS;
    const hasBoardStudents = savedList.some((r) => Boolean(r.studentName && r.subjectMarks?.length));
    return hasBoardStudents ? savedList : [...INITIAL_OFFLINE_RESULTS, ...savedList];
  });
  const [payments, setPayments] = useState<PaymentRecord[]>(saved.payments ?? INITIAL_PAYMENTS);
  const [homework, setHomework] = useState<HomeworkItem[]>(saved.homework ?? INITIAL_HOMEWORK);
  const [notices, setNotices] = useState<NoticeItem[]>(saved.notices ?? INITIAL_NOTICES);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    saved.notifications ?? INITIAL_NOTIFICATIONS
  );
  const [tickets, setTickets] = useState<SupportTicket[]>(saved.tickets ?? INITIAL_TICKETS);
  const [selectedCourseToBuy, setSelectedCourseToBuy] = useState<string>('crs-class-10');

  // Firebase Auth & Real-Time Cross-Browser Cloud Sync State
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isFirebaseAdmin, setIsFirebaseAdmin] = useState(false);
  const [isPrimaryFirebaseAdmin, setIsPrimaryFirebaseAdmin] = useState(false);
  const [cloudSeeded, setCloudSeeded] = useState(false);
  const [settingsChecked, setSettingsChecked] = useState(false);
  const [cloudSyncWarning, setCloudSyncWarning] = useState('');
  const [unsyncedLocalCount, setUnsyncedLocalCount] = useState(0);
  const [authorizedCoAdmins, setAuthorizedCoAdmins] = useState<
    Array<{ uid: string; email: string; addedBy: string }>
  >([]);
  const [loginUsers, setLoginUsers] = useState<LoginUserRecord[]>(() => loadSavedLoginUsers());
  const [authBlockNotice, setAuthBlockNotice] = useState('');

  const cloudSeededRef = useRef(false);
  const isFirebaseAdminRef = useRef(false);
  const autoSeededOnceRef = useRef(false);
  const unsyncedLocalCountRef = useRef(0);
  const loginUsersRef = useRef<LoginUserRecord[]>(loginUsers);

  useEffect(() => {
    loginUsersRef.current = loginUsers;
    try {
      localStorage.setItem(LOGIN_USERS_STORAGE_KEY, JSON.stringify(loginUsers));
    } catch {
      // ignore storage errors
    }
  }, [loginUsers]);

  useEffect(() => {
    cloudSeededRef.current = cloudSeeded;
  }, [cloudSeeded]);

  useEffect(() => {
    isFirebaseAdminRef.current = isFirebaseAdmin;
  }, [isFirebaseAdmin]);

  useEffect(() => {
    unsyncedLocalCountRef.current = unsyncedLocalCount;
  }, [unsyncedLocalCount]);

  useEffect(() => {
    try {
      if (authSession.isLoggedIn) {
        localStorage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(authSession));
      } else {
        localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [authSession]);

  const checkIdentityBlocked = async (identity: {
    uid?: string;
    email?: string;
    phone?: string;
  }): Promise<{ blocked: boolean; reason?: string }> => {
    if (isPrimaryAdminEmail(identity.email)) {
      return { blocked: false };
    }
    const localMatch = loginUsersRef.current.find((u) => isSameLoginUser(u, identity));
    if (localMatch?.status === 'blocked') {
      return { blocked: true, reason: localMatch.blockedReason };
    }
    if (identity.uid && auth.currentUser?.uid === identity.uid) {
      try {
        const snap = await getDoc(doc(db, 'login_users', safeId(identity.uid, 'lusr')));
        if (snap.exists() && snap.data()?.status === 'blocked') {
          return {
            blocked: true,
            reason:
              typeof snap.data()?.blockedReason === 'string'
                ? snap.data()?.blockedReason
                : undefined,
          };
        }
      } catch {
        // ignore network errors
      }
    }
    try {
      const keys = await buildBlockedIdentityKeys(identity);
      for (const key of keys) {
        const blkSnap = await getDoc(doc(db, 'blocked_identities', key));
        if (blkSnap.exists() && blkSnap.data()?.blocked === true) {
          return {
            blocked: true,
            reason:
              typeof blkSnap.data()?.reason === 'string'
                ? blkSnap.data()?.reason
                : undefined,
          };
        }
      }
    } catch {
      // ignore offline checks
    }
    return { blocked: false };
  };

  const recordLoginUser = (
    params: {
      uid?: string;
      name: string;
      email: string;
      phone?: string;
      role: UserRole;
      loginMethod: 'google' | 'account' | 'whatsapp';
      photoUrl?: string;
      batch?: string;
      rollNumber?: string;
      incrementCount?: boolean;
    },
    syncSelfToCloud = false
  ): LoginUserRecord => {
    const now = new Date().toISOString();
    const cleanEmail = (params.email || '').trim();
    const cleanPhone = (params.phone || '').replace(/\D/g, '').slice(-10);
    const existing = loginUsersRef.current.find((u) =>
      isSameLoginUser(u, { uid: params.uid, email: cleanEmail, phone: cleanPhone })
    );
    const id = params.uid
      ? safeId(params.uid, 'lusr')
      : existing?.id ||
        safeId(`acct_${cleanPhone || cleanEmail.toLowerCase() || Date.now()}`, 'acct');

    const nextRecord: LoginUserRecord = {
      id,
      uid: params.uid || existing?.uid,
      name: params.name.trim() || existing?.name || 'Student',
      email: cleanEmail || existing?.email || '',
      phone: cleanPhone || existing?.phone || '',
      role: params.role,
      loginMethod: params.loginMethod,
      photoUrl:
        params.photoUrl !== undefined
          ? params.photoUrl
          : existing?.photoUrl,
      batch: params.batch || existing?.batch || profile.batchName,
      rollNumber: params.rollNumber || existing?.rollNumber || profile.rollNumber,
      status: existing?.status === 'blocked' ? 'blocked' : 'active',
      blockedReason: existing?.blockedReason,
      firstLoginAt: existing?.firstLoginAt || now,
      lastLoginAt: params.incrementCount ? now : existing?.lastLoginAt || now,
      loginCount: (existing?.loginCount || 0) + (params.incrementCount || !existing ? 1 : 0),
      deviceHint: getDeviceHint(),
    };

    const nextList = [
      nextRecord,
      ...loginUsersRef.current.filter((u) => u.id !== nextRecord.id),
    ].sort((a, b) => b.lastLoginAt.localeCompare(a.lastLoginAt));
    loginUsersRef.current = nextList;
    setLoginUsers(nextList);

    if (
      (syncSelfToCloud && auth.currentUser && nextRecord.uid === auth.currentUser.uid) ||
      isFirebaseAdminRef.current
    ) {
      void setDoc(doc(db, 'login_users', nextRecord.id), serializeLoginUser(nextRecord)).catch(
        () => {}
      );
    }

    return nextRecord;
  };

  // 1. Track Firebase Auth & Admin status and sync active Google session
  useEffect(() => {
    let activeDocUnsub: (() => void) | null = null;
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (activeDocUnsub) {
        activeDocUnsub();
        activeDocUnsub = null;
      }
      setFirebaseUser(user);
      if (!user) {
        setIsFirebaseAdmin(false);
        setIsPrimaryFirebaseAdmin(false);
        setAuthSession((prev) =>
          prev.method === 'google' ? { ...DEFAULT_AUTH_SESSION } : prev
        );
        setAuthReady(true);
        return;
      }
      const isPrimary = Boolean(user.emailVerified) && isPrimaryAdminEmail(user.email);
      setIsPrimaryFirebaseAdmin(isPrimary);
      let allowed = isPrimary;
      if (!allowed) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', user.uid));
          allowed = adminSnap.exists();
        } catch {
          allowed = false;
        }
      }

      if (!isPrimary) {
        const blk = await checkIdentityBlocked({
          uid: user.uid,
          email: user.email || '',
        });
        if (blk.blocked) {
          await signOut(auth).catch(() => {});
          setIsFirebaseAdmin(false);
          setIsPrimaryFirebaseAdmin(false);
          setAuthSession({ ...DEFAULT_AUTH_SESSION });
          setAuthBlockNotice(
            lang === 'hi'
              ? `आपका खाता एडमिन द्वारा ब्लॉक कर दिया गया है${blk.reason ? ` (${blk.reason})` : ''}।`
              : `Your account has been blocked by the Admin${blk.reason ? ` (${blk.reason})` : ''}.`
          );
          setAuthReady(true);
          return;
        }
      }

      setIsFirebaseAdmin(allowed);
      if (allowed) {
        setCloudSyncWarning('');
        setAdminUnlocked(true);
        setRole('admin');
      }

      let cloudPhoto: string | undefined;
      try {
        const userDocSnap = await getDoc(doc(db, 'login_users', safeId(user.uid, 'lusr')));
        if (userDocSnap.exists()) {
          const data = userDocSnap.data();
          if (typeof data?.photoUrl === 'string' && data.photoUrl) {
            cloudPhoto = data.photoUrl;
          }
        }
      } catch {
        // ignore read error
      }

      const existingLocal = loginUsersRef.current.find((u) =>
        isSameLoginUser(u, { uid: user.uid, email: user.email || '' })
      );
      const effectivePhoto =
        profile.photoUrl ||
        existingLocal?.photoUrl ||
        cloudPhoto ||
        authSession.photoUrl ||
        user.photoURL ||
        undefined;

      const resolvedRole: UserRole = allowed
        ? 'admin'
        : authSession.role === 'teacher'
          ? 'teacher'
          : 'student';

      setAuthSession((prev) => ({
        isLoggedIn: true,
        method: 'google',
        role: resolvedRole,
        name: user.displayName || prev.name || 'Student',
        email: user.email || prev.email || '',
        phone: prev.phone,
        photoUrl: effectivePhoto,
        uid: user.uid,
        loggedInAt: prev.loggedInAt || new Date().toISOString(),
      }));
      if (user.displayName || user.email || effectivePhoto) {
        setProfile((prev) => ({
          ...prev,
          name: user.displayName || prev.name,
          email: user.email || prev.email,
          photoUrl: prev.photoUrl || effectivePhoto,
        }));
      }

      recordLoginUser(
        {
          uid: user.uid,
          name: user.displayName || existingLocal?.name || 'Student',
          email: user.email || existingLocal?.email || '',
          phone: existingLocal?.phone || '',
          role: resolvedRole,
          loginMethod: 'google',
          photoUrl: effectivePhoto,
          incrementCount: !existingLocal,
        },
        true
      );

      if (!isPrimary) {
        activeDocUnsub = onSnapshot(
          doc(db, 'login_users', safeId(user.uid, 'lusr')),
          (snap) => {
            if (snap.exists() && snap.data()?.status === 'blocked') {
              const reason =
                typeof snap.data()?.blockedReason === 'string'
                  ? snap.data()?.blockedReason
                  : '';
              void signOut(auth).catch(() => {});
              setAuthSession({ ...DEFAULT_AUTH_SESSION });
              setRole('student');
              setAuthBlockNotice(
                lang === 'hi'
                  ? `आपका खाता एडमिन द्वारा ब्लॉक कर दिया गया है${reason ? ` (${reason})` : ''}।`
                  : `Your account was blocked by the Admin${reason ? ` (${reason})` : ''}.`
              );
              setRoute('login');
            }
          },
          () => {}
        );
      }

      setAuthReady(true);
    });
    return () => {
      if (activeDocUnsub) activeDocUnsub();
      unsub();
    };
  }, []);

  // 2. Public Real-Time Firestore Listeners (runs on EVERY browser automatically!)
  useEffect(() => {
    const unsubs: Array<() => void> = [];

    // Global settings (`academy_settings/main`)
    unsubs.push(
      onSnapshot(
        doc(db, 'academy_settings', 'main'),
        (snap) => {
          setSettingsChecked(true);
          if (snap.exists()) {
            const raw = snap.data() as Partial<AppConfig>;
            cloudSeededRef.current = true;
            setCloudSeeded(true);
            setAppConfig((prev) => ({
              ...INITIAL_APP_CONFIG,
              ...prev,
              ...raw,
              categories:
                Array.isArray(raw.categories) && raw.categories.length > 0
                  ? raw.categories
                  : INITIAL_APP_CONFIG.categories,
            }));
          } else {
            cloudSeededRef.current = false;
            setCloudSeeded(false);
          }
        },
        (err) => {
          setSettingsChecked(true);
          console.error('academy_settings listener error:', err);
        }
      )
    );

    const sortByOrder = <T,>(items: Array<T & { order?: number }>): T[] =>
      [...items].sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0));

    const listenPublic = <T,>(
      colName: string,
      setter: (items: T[]) => void,
      mapper?: (raw: Record<string, unknown>) => T
    ) => {
      const qRef = query(collection(db, colName), where('isPublic', '==', true));
      unsubs.push(
        onSnapshot(
          qRef,
          (snap) => {
            if (snap.empty && !cloudSeededRef.current) return;
            const list = snap.docs.map((d) => {
              const raw = d.data() as Record<string, unknown>;
              return mapper ? mapper(raw) : (raw as unknown as T);
            });
            setter(sortByOrder(list as Array<T & { order?: number }>));
          },
          (err) => {
            console.error(`${colName} listener error:`, err);
          }
        )
      );
    };

    listenPublic<HeroCourseSlide>('hero_slides', (items) => {
      if (items.length > 0) setHeroSlides(items);
    });
    listenPublic<TopperPosterSlide>('topper_posters', (items) => {
      if (items.length > 0) setTopperPosters(items);
    });
    listenPublic<OfflineExamResult>('offline_results', setOfflineResults);
    listenPublic<Course>('courses', setCourses);
    listenPublic<RecordedClass>('classes', setClasses);
    listenPublic<StudyNote>('notes', setNotes, deserializeStudyNote);
    listenPublic<LiveSession>('live_sessions', setLiveSessions);
    listenPublic<TestSeries>('tests', setTests);
    listenPublic<McqQuestion>('quiz_questions', setQuizQuestions);
    listenPublic<HomeworkItem>('homework', setHomework);
    listenPublic<NoticeItem>('notices', setNotices);
    listenPublic<NotificationItem>('notifications', setNotifications);
    listenPublic<ExamResult>('exam_results', setResults);

    return () => {
      unsubs.forEach((u) => u());
    };
  }, []);

  // 3. Protected PII & Admin Directory Listeners
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    const unsubs: Array<() => void> = [];

    if (isPrimaryFirebaseAdmin) {
      unsubs.push(
        onSnapshot(
          collection(db, 'managed_users'),
          (snap) => {
            if (snap.empty && !cloudSeededRef.current) return;
            const items = snap.docs
              .map((d) => d.data() as ManagedUser & { order?: number })
              .sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0));
            setManagedUsers(items);
          },
          (err) => console.error('Firestore managed_users listener error:', err)
        )
      );
      unsubs.push(
        onSnapshot(
          collection(db, 'payments'),
          (snap) => {
            if (snap.empty && !cloudSeededRef.current) return;
            const items = snap.docs
              .map((d) => d.data() as PaymentRecord & { order?: number })
              .sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0));
            setPayments(items);
          },
          (err) => console.error('Firestore payments listener error:', err)
        )
      );
      unsubs.push(
        onSnapshot(
          collection(db, 'tickets'),
          (snap) => {
            if (snap.empty && !cloudSeededRef.current) return;
            const items = snap.docs
              .map((d) => d.data() as SupportTicket & { order?: number })
              .sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0));
            setTickets(items);
          },
          (err) => console.error('Firestore tickets listener error:', err)
        )
      );
      unsubs.push(
        onSnapshot(
          collection(db, 'admins'),
          (snap) => {
            const list = snap.docs.map((d) => {
              const raw = d.data() as { uid?: string; email?: string; addedBy?: string };
              return {
                uid: raw.uid || d.id,
                email: raw.email || '',
                addedBy: raw.addedBy || '',
              };
            });
            setAuthorizedCoAdmins(list);
          },
          (err) => console.error('Firestore admins listener error:', err)
        )
      );
      unsubs.push(
        onSnapshot(
          collection(db, 'login_users'),
          (snap) => {
            if (snap.empty) return;
            const cloudUsers = snap.docs.map((d) =>
              deserializeLoginUser(d.data() as Record<string, unknown>)
            );
            setLoginUsers((prev) => {
              const map = new Map(prev.map((u) => [u.id, u]));
              cloudUsers.forEach((cu) => {
                map.set(cu.id, cu);
              });
              return Array.from(map.values()).sort((a, b) =>
                b.lastLoginAt.localeCompare(a.lastLoginAt)
              );
            });
          },
          (err) => console.error('Firestore login_users listener error:', err)
        )
      );
    } else {
      unsubs.push(
        onSnapshot(
          query(collection(db, 'payments'), where('ownerUid', '==', firebaseUser.uid)),
          (snap) => {
            if (!snap.empty) {
              const cloudOwned = snap.docs.map((d) => d.data() as PaymentRecord);
              setPayments((prev) => {
                const map = new Map(prev.map((p) => [p.id, p]));
                cloudOwned.forEach((p) => map.set(p.id, p));
                return Array.from(map.values());
              });
            }
          },
          (err) => console.error('Firestore student payments listener error:', err)
        )
      );
      unsubs.push(
        onSnapshot(
          query(collection(db, 'tickets'), where('ownerUid', '==', firebaseUser.uid)),
          (snap) => {
            if (!snap.empty) {
              const cloudOwned = snap.docs.map((d) => d.data() as SupportTicket);
              setTickets((prev) => {
                const map = new Map(prev.map((t) => [t.id, t]));
                cloudOwned.forEach((t) => map.set(t.id, t));
                return Array.from(map.values());
              });
            }
          },
          (err) => console.error('Firestore student tickets listener error:', err)
        )
      );
    }

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [authReady, firebaseUser, isPrimaryFirebaseAdmin]);

  // Ensure local/account saved session is also verified against blocklist
  useEffect(() => {
    if (!authSession.isLoggedIn || authSession.method === 'google') return;
    let cancelled = false;
    void checkIdentityBlocked({
      email: authSession.email,
      phone: authSession.phone,
    }).then((blk) => {
      if (cancelled || !blk.blocked) return;
      setAuthSession({ ...DEFAULT_AUTH_SESSION });
      setRole('student');
      setAuthBlockNotice(
        lang === 'hi'
          ? `आपका खाता एडमिन द्वारा ब्लॉक कर दिया गया है${blk.reason ? ` (${blk.reason})` : ''}।`
          : `Your account has been blocked by the Admin${blk.reason ? ` (${blk.reason})` : ''}.`
      );
      setRoute('login');
    });
    return () => {
      cancelled = true;
    };
  }, [authSession.isLoggedIn, authSession.method, authSession.email, authSession.phone, loginUsers]);

  // 4. First-time Cloud Database Seed when Admin connects with Google
  useEffect(() => {
    if (!authReady || !isFirebaseAdmin || !settingsChecked || cloudSeeded || autoSeededOnceRef.current) {
      return;
    }
    autoSeededOnceRef.current = true;
    void pushFullDatasetToCloud({
      appConfig,
      heroSlides,
      topperPosters,
      offlineResults,
      courses,
      classes,
      notes,
      liveSessions,
      tests,
      quizQuestions,
      homework,
      notices,
      notifications,
      results,
      managedUsers,
      payments,
      tickets,
    }).catch((err) => {
      console.error('Initial cloud seed error:', err);
      autoSeededOnceRef.current = false;
    });
  }, [
    authReady,
    isFirebaseAdmin,
    settingsChecked,
    cloudSeeded,
    appConfig,
    heroSlides,
    topperPosters,
    offlineResults,
    courses,
    classes,
    notes,
    liveSessions,
    tests,
    quizQuestions,
    homework,
    notices,
    notifications,
    results,
    managedUsers,
    payments,
    tickets,
  ]);

  useEffect(() => {
    try {
      const payload: PersistedAppData = {
        appConfig,
        heroSlides,
        topperPosters,
        profile,
        managedUsers,
        courses,
        classes,
        notes,
        liveSessions,
        tests,
        quizQuestions,
        results,
        offlineResults,
        payments,
        homework,
        notices,
        notifications,
        tickets,
      };
      localStorage.setItem(APP_DATA_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    appConfig,
    heroSlides,
    topperPosters,
    profile,
    managedUsers,
    courses,
    classes,
    notes,
    liveSessions,
    tests,
    quizQuestions,
    results,
    offlineResults,
    payments,
    homework,
    notices,
    notifications,
    tickets,
  ]);

  useEffect(() => {
    const checkSecretAdminRoute = () => {
      const hash = window.location.hash;
      const params = new URLSearchParams(window.location.search);
      if (hash === '#gd-admin' || params.get('portal') === 'gd-admin') {
        setRoute('admin');
      }
    };
    checkSecretAdminRoute();
    window.addEventListener('hashchange', checkSecretAdminRoute);
    return () => window.removeEventListener('hashchange', checkSecretAdminRoute);
  }, []);

  const unreadNotifications = notifications.filter((n) => !n.read).length;

  const navigate = (nextRoute: PageRoute) => {
    if (nextRoute !== 'admin' && window.location.hash === '#gd-admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isLoggedIn = Boolean(authSession.isLoggedIn || firebaseUser);

  const handleAuthSuccess = async (
    nextRole: UserRole,
    details?: {
      name?: string;
      email?: string;
      phone?: string;
      photoUrl?: string;
      method?: 'account' | 'whatsapp' | 'google';
    }
  ) => {
    const nextName = details?.name?.trim() || profile.name;
    const nextEmail = details?.email?.trim() || profile.email;
    const nextPhone = details?.phone?.trim() || profile.phone;

    const blk = await checkIdentityBlocked({
      email: nextEmail,
      phone: nextPhone,
    });
    if (blk.blocked) {
      throw new Error(
        lang === 'hi'
          ? `आपका खाता एडमिन द्वारा ब्लॉक कर दिया गया है${blk.reason ? ` (${blk.reason})` : ''}। सहायता के लिए कोचिंग एडमिन से संपर्क करें।`
          : `Your account has been blocked by the Admin${blk.reason ? ` (${blk.reason})` : ''}.`
      );
    }

    const existingUser = loginUsersRef.current.find((u) =>
      isSameLoginUser(u, { email: nextEmail, phone: nextPhone })
    );
    const nextPhoto = details?.photoUrl || existingUser?.photoUrl || profile.photoUrl;

    setAuthBlockNotice('');
    setRole(nextRole);
    setProfile((prev) => ({
      ...prev,
      name: nextName,
      email: nextEmail,
      phone: nextPhone,
      photoUrl: nextPhoto,
    }));
    setAuthSession({
      isLoggedIn: true,
      method: details?.method === 'google' ? 'google' : 'account',
      role: nextRole,
      name: nextName,
      email: nextEmail,
      phone: nextPhone,
      photoUrl: nextPhoto,
      loggedInAt: new Date().toISOString(),
    });

    recordLoginUser({
      name: nextName,
      email: nextEmail,
      phone: nextPhone,
      role: nextRole,
      loginMethod: details?.method === 'whatsapp' ? 'whatsapp' : 'account',
      photoUrl: nextPhoto,
      incrementCount: true,
    });

    if (nextRole === 'teacher') navigate('teacher');
    else navigate('dashboard');
  };

  const handleUpdateStudentPhoto = (photoUrl: string | undefined) => {
    setProfile((prev) => ({ ...prev, photoUrl }));
    setAuthSession((prev) => (prev.isLoggedIn ? { ...prev, photoUrl } : prev));
    const targetEmail = authSession.isLoggedIn ? authSession.email : profile.email;
    const targetPhone = authSession.isLoggedIn ? authSession.phone : profile.phone;
    updateRegisteredAccountPhoto(targetEmail, targetPhone, photoUrl);

    const matched = loginUsersRef.current.find((u) =>
      isSameLoginUser(u, {
        uid: firebaseUser?.uid || authSession.uid,
        email: targetEmail,
        phone: targetPhone,
      })
    );

    if (matched) {
      const updatedUser: LoginUserRecord = { ...matched, photoUrl };
      const nextList = loginUsersRef.current.map((u) =>
        u.id === updatedUser.id ? updatedUser : u
      );
      loginUsersRef.current = nextList;
      setLoginUsers(nextList);

      if (
        (auth.currentUser && updatedUser.uid === auth.currentUser.uid) ||
        isFirebaseAdminRef.current
      ) {
        void setDoc(
          doc(db, 'login_users', updatedUser.id),
          serializeLoginUser(updatedUser)
        ).catch(() => {});
      }
    } else if (isLoggedIn) {
      recordLoginUser(
        {
          uid: firebaseUser?.uid || authSession.uid,
          name: authSession.name || profile.name,
          email: targetEmail || '',
          phone: targetPhone || '',
          role: authSession.role || role,
          loginMethod: authSession.method === 'google' ? 'google' : 'account',
          photoUrl,
          incrementCount: false,
        },
        true
      );
    }
  };

  const handleToggleBlockLoginUser = async (target: LoginUserRecord, reason?: string) => {
    const willBlock = target.status !== 'blocked';
    const nextRecord: LoginUserRecord = {
      ...target,
      status: willBlock ? 'blocked' : 'active',
      blockedReason: willBlock ? reason || 'Admin द्वारा ब्लॉक किया गया' : undefined,
    };

    const nextList = loginUsersRef.current.map((u) =>
      u.id === target.id ? nextRecord : u
    );
    loginUsersRef.current = nextList;
    setLoginUsers(nextList);

    if (isFirebaseAdminRef.current) {
      try {
        await cloudUpsertDoc('login_users', nextRecord.id, serializeLoginUser(nextRecord));
        const keys = await buildBlockedIdentityKeys(target);
        await Promise.all(
          keys.map((key) =>
            willBlock
              ? cloudUpsertDoc(
                  'blocked_identities',
                  key,
                  serializeBlockedIdentity(key, nextRecord.blockedReason)
                )
              : cloudDeleteDoc('blocked_identities', key)
          )
        );
      } catch (err) {
        console.error('Failed to sync user block status:', err);
      }
    }

    if (
      willBlock &&
      authSession.isLoggedIn &&
      !isPrimaryAdminEmail(authSession.email) &&
      isSameLoginUser(target, {
        uid: authSession.uid,
        email: authSession.email,
        phone: authSession.phone,
      })
    ) {
      setAuthSession({ ...DEFAULT_AUTH_SESSION });
      setRole('student');
    }
  };

  const handleDeleteLoginUser = async (target: LoginUserRecord) => {
    const nextList = loginUsersRef.current.filter((u) => u.id !== target.id);
    loginUsersRef.current = nextList;
    setLoginUsers(nextList);
    removeRegisteredAccount(target.email, target.phone);

    if (isFirebaseAdminRef.current) {
      try {
        await cloudDeleteDoc('login_users', target.id);
        const keys = await buildBlockedIdentityKeys(target);
        await Promise.all(keys.map((key) => cloudDeleteDoc('blocked_identities', key)));
      } catch (err) {
        console.error('Failed to delete user record:', err);
      }
    }

    if (
      authSession.isLoggedIn &&
      !isPrimaryAdminEmail(authSession.email) &&
      isSameLoginUser(target, {
        uid: authSession.uid,
        email: authSession.email,
        phone: authSession.phone,
      })
    ) {
      setAuthSession({ ...DEFAULT_AUTH_SESSION });
      setRole('student');
    }
  };

  const handleLogout = async () => {
    try {
      if (auth.currentUser) {
        await signOut(auth);
      }
    } catch {
      // ignore signOut errors
    }
    try {
      localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    setAuthSession({ ...DEFAULT_AUTH_SESSION });
    setRole('student');
    setAdminUnlocked(false);
    setIsFirebaseAdmin(false);
    setIsPrimaryFirebaseAdmin(false);
    navigate('index');
  };

  const formatFirebaseAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    if (code === 'auth/unauthorized-domain') {
      return lang === 'hi'
        ? `इस वेबसाइट डोमेन (${host}) को Firebase Authorized Domains में जोड़ना ज़रूरी है (Firebase Console → Authentication → Settings → Authorized domains)।`
        : `Domain (${host}) must be added to Firebase Authentication → Settings → Authorized domains.`;
    }
    if (code === 'auth/popup-blocked') {
      return lang === 'hi'
        ? 'ब्राउज़र ने Google लॉगिन पॉप-अप रोक दिया! कृपया पॉप-अप Allow करें या ऐप को सीधे ब्राउज़र टैब में खोलें।'
        : 'Browser blocked the Google Sign-In popup! Please allow popups or open the app in a direct browser tab.';
    }
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return lang === 'hi'
        ? 'Google लॉगिन पॉप-अप बंद हो गया था — कृपया दोबारा प्रयास करें।'
        : 'Google Sign-In popup was closed — please try again.';
    }
    return err instanceof Error ? err.message : 'Google Sign-In failed.';
  };

  const handleGoogleLogin = async (targetRole: UserRole = 'student') => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const u = cred.user;
      const isPrimary = Boolean(u.emailVerified) && isPrimaryAdminEmail(u.email);
      let allowed = isPrimary;
      if (!allowed) {
        try {
          const snap = await getDoc(doc(db, 'admins', u.uid));
          allowed = snap.exists();
        } catch {
          allowed = false;
        }
      }
      if (!isPrimary) {
        const blk = await checkIdentityBlocked({
          uid: u.uid,
          email: u.email || '',
        });
        if (blk.blocked) {
          await signOut(auth).catch(() => {});
          throw new Error(
            lang === 'hi'
              ? `आपका खाता एडमिन द्वारा ब्लॉक कर दिया गया है${blk.reason ? ` (${blk.reason})` : ''}। सहायता के लिए कोचिंग एडमिन से संपर्क करें।`
              : `Your account has been blocked by the Admin${blk.reason ? ` (${blk.reason})` : ''}.`
          );
        }
      }

      setIsPrimaryFirebaseAdmin(isPrimary);
      isFirebaseAdminRef.current = allowed;
      setIsFirebaseAdmin(allowed);

      const finalRole: UserRole = allowed ? 'admin' : targetRole === 'teacher' ? 'teacher' : 'student';
      const displayName = u.displayName || profile.name;
      const userEmail = u.email || profile.email;
      const existingLocal = loginUsersRef.current.find((lu) =>
        isSameLoginUser(lu, { uid: u.uid, email: userEmail })
      );
      const effectivePhoto =
        profile.photoUrl || existingLocal?.photoUrl || u.photoURL || undefined;

      setAuthBlockNotice('');
      setRole(finalRole);
      setProfile((prev) => ({
        ...prev,
        name: displayName,
        email: userEmail,
        photoUrl: prev.photoUrl || effectivePhoto,
      }));
      setAuthSession({
        isLoggedIn: true,
        method: 'google',
        role: finalRole,
        name: displayName,
        email: userEmail,
        photoUrl: effectivePhoto,
        uid: u.uid,
        loggedInAt: new Date().toISOString(),
      });

      recordLoginUser(
        {
          uid: u.uid,
          name: displayName,
          email: userEmail,
          phone: existingLocal?.phone || profile.phone || '',
          role: finalRole,
          loginMethod: 'google',
          photoUrl: effectivePhoto,
          incrementCount: true,
        },
        true
      );

      if (allowed) {
        setCloudSyncWarning('');
        setAdminUnlocked(true);
        if (unsyncedLocalCountRef.current > 0) {
          autoSeededOnceRef.current = true;
          await pushFullDatasetToCloud({
            appConfig,
            heroSlides,
            topperPosters,
            offlineResults,
            courses,
            classes,
            notes,
            liveSessions,
            tests,
            quizQuestions,
            homework,
            notices,
            notifications,
            results,
            managedUsers,
            payments,
            tickets,
          });
          unsyncedLocalCountRef.current = 0;
          setUnsyncedLocalCount(0);
        }
      }

      if (targetRole === 'teacher') navigate('teacher');
      else if (allowed) navigate('admin');
      else navigate('dashboard');
    } catch (err) {
      const cleanMsg = formatFirebaseAuthError(err);
      setCloudSyncWarning(cleanMsg);
      throw new Error(cleanMsg);
    }
  };

  const markUnsyncedLocalEdit = () => {
    unsyncedLocalCountRef.current += 1;
    setUnsyncedLocalCount(unsyncedLocalCountRef.current);
  };

  const runAdminCloudWrite = (task: () => Promise<void>) => {
    if (!isFirebaseAdminRef.current) {
      markUnsyncedLocalEdit();
      setCloudSyncWarning(
        lang === 'hi'
          ? 'यह बदलाव अभी केवल इसी ब्राउज़र में सेव हुआ है। हर ब्राउज़र व मोबाइल पर भेजने के लिए "Google से Sync चालू करें" पर क्लिक करें।'
          : 'Saved locally only. Click "Connect Google Sync" so uploads appear across all browsers & devices.'
      );
      return;
    }
    setCloudSyncWarning('');
    void task().catch((err) => {
      markUnsyncedLocalEdit();
      const rawMsg = err instanceof Error ? err.message : String(err || '');
      console.error('Cloud write failed:', rawMsg);
      if (rawMsg.includes('exceeds maximum allowed size')) {
        setCloudSyncWarning(
          lang === 'hi'
            ? 'फ़ाइल का साइज बहुत बड़ा है (1 MB से अधिक), इसलिए क्लाउड पर नहीं जा सकी — कृपया छोटी फोटो या PDF अपलोड करें।'
            : 'Uploaded file exceeded Firestore 1 MB limit — please use a smaller image or PDF.'
        );
      } else if (rawMsg.toLowerCase().includes('permission') || rawMsg.includes('PERMISSION_DENIED')) {
        setCloudSyncWarning(
          lang === 'hi'
            ? 'क्लाउड अनुमति अस्वीकार हुई — कृपया अधिकृत Gmail (abhaykumar21022008@gmail.com) से Google Sync करें।'
            : 'Cloud write denied — please sign in with an authorized Admin Gmail account.'
        );
      } else {
        setCloudSyncWarning(
          lang === 'hi'
            ? 'क्लाउड सिंक में त्रुटि आई — कृपया इंटरनेट व Google Admin लॉगिन जांचें।'
            : 'Cloud sync error — please verify internet & Google Admin sign-in.'
        );
      }
    });
  };

  const handleGoogleAdminSignIn = async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const u = cred.user;
      const isPrimary = Boolean(u.emailVerified) && isPrimaryAdminEmail(u.email);
      let allowed = isPrimary;
      if (!allowed) {
        try {
          const snap = await getDoc(doc(db, 'admins', u.uid));
          allowed = snap.exists();
        } catch {
          allowed = false;
        }
      }
      setIsPrimaryFirebaseAdmin(isPrimary);
      isFirebaseAdminRef.current = allowed;
      setIsFirebaseAdmin(allowed);
      if (allowed) {
        setCloudSyncWarning('');
        setAdminUnlocked(true);
        setRole('admin');
        setAuthSession({
          isLoggedIn: true,
          method: 'google',
          role: 'admin',
          name: u.displayName || profile.name,
          email: u.email || profile.email,
          photoUrl: u.photoURL || undefined,
          uid: u.uid,
          loggedInAt: new Date().toISOString(),
        });

        // If the admin made local uploads before connecting Google Sync, push them immediately to Cloud!
        if (unsyncedLocalCountRef.current > 0) {
          autoSeededOnceRef.current = true;
          await pushFullDatasetToCloud({
            appConfig,
            heroSlides,
            topperPosters,
            offlineResults,
            courses,
            classes,
            notes,
            liveSessions,
            tests,
            quizQuestions,
            homework,
            notices,
            notifications,
            results,
            managedUsers,
            payments,
            tickets,
          });
          unsyncedLocalCountRef.current = 0;
          setUnsyncedLocalCount(0);
        }
      } else {
        const allowedListText = PRIMARY_ADMIN_EMAILS.join(' या ');
        const allowedListEn = PRIMARY_ADMIN_EMAILS.join(' or ');
        const msg =
          lang === 'hi'
            ? `Google खाता (${u.email || u.uid}) अभी Admin के रूप में अधिकृत नहीं है। मुख्य Admin (${allowedListText}) से लॉगिन करें।`
            : `Google account (${u.email || u.uid}) is not authorized as Admin yet. Sign in with ${allowedListEn}.`;
        setCloudSyncWarning(msg);
        throw new Error(msg);
      }
    } catch (err) {
      const cleanMsg = formatFirebaseAuthError(err);
      setCloudSyncWarning(cleanMsg);
      throw new Error(cleanMsg);
    }
  };

  const handleGoogleAdminSignOut = async () => {
    await signOut(auth);
    setIsFirebaseAdmin(false);
    setIsPrimaryFirebaseAdmin(false);
  };

  const handleForceSyncToCloud = async () => {
    if (!isFirebaseAdminRef.current) {
      setCloudSyncWarning(
        lang === 'hi'
          ? 'क्लाउड पर भेजने से पहले कृपया Google Admin Sync कनेक्ट करें।'
          : 'Please connect Google Admin Sync before pushing data to cloud.'
      );
      return;
    }
    await pushFullDatasetToCloud({
      appConfig,
      heroSlides,
      topperPosters,
      offlineResults,
      courses,
      classes,
      notes,
      liveSessions,
      tests,
      quizQuestions,
      homework,
      notices,
      notifications,
      results,
      managedUsers,
      payments,
      tickets,
    });
    unsyncedLocalCountRef.current = 0;
    setUnsyncedLocalCount(0);
    setCloudSyncWarning('');
  };

  const handleAuthorizeCoAdmin = async (uid: string, email: string) => {
    const cleanUid = safeId(uid, 'uid');
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      email: email.trim() || 'co-admin',
      addedBy: firebaseUser?.email || PRIMARY_ADMIN_EMAIL,
      updatedAt: serverTimestamp(),
    });
  };

  const handleRevokeCoAdmin = async (uid: string) => {
    const cleanUid = safeId(uid, 'uid');
    await deleteDoc(doc(db, 'admins', cleanUid));
  };

  const handleToggleBookmark = (id: string) => {
    setClasses((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const next = { ...c, bookmarked: !c.bookmarked };
        if (isFirebaseAdminRef.current) {
          void cloudUpsertDoc('classes', next.id, serializeRecordedClass(next, 0)).catch(() => {});
        }
        return next;
      })
    );
  };

  const handleMarkWatched = (id: string, percent: number) => {
    setClasses((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const next = { ...c, watchedPercent: percent };
        if (isFirebaseAdminRef.current) {
          void cloudUpsertDoc('classes', next.id, serializeRecordedClass(next, 0)).catch(() => {});
        }
        return next;
      })
    );
  };

  const handleToggleReminder = (id: string) => {
    setLiveSessions((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const next = { ...s, reminderSet: !s.reminderSet };
        if (isFirebaseAdminRef.current) {
          void cloudUpsertDoc('live_sessions', next.id, serializeLiveSession(next, 0)).catch(() => {});
        }
        return next;
      })
    );
  };

  const handleSubmitTest = (newResult: ExamResult) => {
    setResults((prev) => [newResult, ...prev]);
    if (auth.currentUser) {
      void cloudUpsertDoc(
        'exam_results',
        newResult.id,
        serializeExamResult(newResult, -Date.now(), auth.currentUser.uid)
      ).catch(() => {});
    }
  };

  const handleSubmitHomework = (id: string, answerText: string, fileName: string) => {
    setHomework((prev) =>
      prev.map((hw) => {
        if (hw.id !== id) return hw;
        const next: HomeworkItem = {
          ...hw,
          status: 'submitted',
          submissionText: answerText,
          attachedFileName: fileName,
        };
        if (auth.currentUser) {
          void cloudUpsertDoc('homework', next.id, serializeHomeworkItem(next, 0)).catch(() => {});
        }
        return next;
      })
    );
  };

  const handleEnrollCourse = (id: string) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const next = { ...c, enrolled: true };
        if (isFirebaseAdminRef.current) {
          void cloudUpsertDoc('courses', next.id, serializeCourse(next, 0)).catch(() => {});
        }
        return next;
      })
    );
  };

  const handleRecordPayment = (record: PaymentRecord) => {
    setPayments((prev) => [record, ...prev]);
    const notif: NotificationItem = {
      id: `notif-fee-${Date.now()}`,
      titleHi: `फीस भुगतान सफल: ${record.courseTitle} (₹${record.amountInr.toLocaleString('en-IN')}) · रसीद ${record.receiptNo}`,
      titleEn: `Fee Paid: ${record.courseTitle} (₹${record.amountInr.toLocaleString('en-IN')}) · Receipt ${record.receiptNo}`,
      timeAgo: 'Just now',
      category: 'Fee',
      read: false,
      targetRoute: 'subscription',
    };
    setNotifications((prev) => [notif, ...prev]);
    if (auth.currentUser) {
      void cloudUpsertDoc(
        'payments',
        record.id,
        serializePaymentRecord(record, -Date.now(), auth.currentUser.uid)
      ).catch(() => {});
      if (isFirebaseAdminRef.current) {
        void cloudUpsertDoc(
          'notifications',
          notif.id,
          serializeNotificationItem(notif, -Date.now())
        ).catch(() => {});
      }
    }
  };

  const handleAddQuestion = (q: McqQuestion) => {
    setQuizQuestions((prev) => [q, ...prev]);
    const nextTests = tests.map((t) =>
      !q.examCategory || t.examCategory === q.examCategory
        ? { ...t, questions: [q, ...t.questions].slice(0, 100) }
        : t
    );
    setTests(nextTests);
    runAdminCloudWrite(async () => {
      await cloudUpsertDoc('quiz_questions', q.id, serializeMcqQuestion(q, -Date.now()));
      await Promise.all(
        nextTests
          .filter((t) => !q.examCategory || t.examCategory === q.examCategory)
          .map((t, idx) => cloudUpsertDoc('tests', t.id, serializeTestSeries(t, idx)))
      );
    });
  };

  const handleAddQuestionsBatch = async (items: McqQuestion[]) => {
    if (items.length === 0) return;
    setQuizQuestions((prev) => [...items, ...prev]);
    const touchedCategories = new Set(items.map((i) => i.examCategory).filter(Boolean));
    const nextTests = tests.map((t) => {
      const matching = items.filter((i) => !i.examCategory || i.examCategory === t.examCategory);
      if (matching.length === 0) return t;
      return { ...t, questions: [...matching, ...t.questions].slice(0, 100) };
    });
    setTests(nextTests);
    runAdminCloudWrite(async () => {
      await cloudAddMcqBatch(items);
      const testsToSync = nextTests.filter(
        (t) => touchedCategories.size === 0 || touchedCategories.has(t.examCategory)
      );
      await Promise.all(
        testsToSync.map((t, idx) => cloudUpsertDoc('tests', t.id, serializeTestSeries(t, idx)))
      );
    });
  };

  const handleUpdateQuestion = (updated: McqQuestion) => {
    setQuizQuestions((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
    const nextTests = tests.map((t) => ({
      ...t,
      questions: t.questions.map((q) => (q.id === updated.id ? updated : q)),
    }));
    setTests(nextTests);
    runAdminCloudWrite(async () => {
      await cloudUpsertDoc(
        'quiz_questions',
        updated.id,
        serializeMcqQuestion(
          updated,
          (updated as McqQuestion & { order?: number }).order ??
            Math.max(0, quizQuestions.findIndex((q) => q.id === updated.id))
        )
      );
      await Promise.all(
        nextTests.map((t, idx) => cloudUpsertDoc('tests', t.id, serializeTestSeries(t, idx)))
      );
    });
  };

  const handleDeleteQuestion = (id: string) => {
    setQuizQuestions((prev) => prev.filter((q) => q.id !== id));
    const nextTests = tests.map((t) => ({
      ...t,
      questions: t.questions.filter((q) => q.id !== id),
    }));
    setTests(nextTests);
    runAdminCloudWrite(async () => {
      await cloudDeleteDoc('quiz_questions', id);
      await Promise.all(
        nextTests.map((t, idx) => cloudUpsertDoc('tests', t.id, serializeTestSeries(t, idx)))
      );
    });
  };

  const handleRenameCategory = (oldName: string, newName: string) => {
    const nextCfg: AppConfig = {
      ...appConfig,
      categories: appConfig.categories.map((c) => (c === oldName ? newName : c)),
    };
    const nextCourses = courses.map((c) =>
      c.examCategory === oldName ? { ...c, examCategory: newName } : c
    );
    const nextClasses = classes.map((c) =>
      c.courseCategory === oldName ? { ...c, courseCategory: newName } : c
    );
    const nextLives = liveSessions.map((s) =>
      s.examCategory === oldName ? { ...s, examCategory: newName } : s
    );
    const nextNotes = notes.map((n) =>
      n.examCategory === oldName ? { ...n, examCategory: newName } : n
    );
    const nextTests = tests.map((t) =>
      t.examCategory === oldName ? { ...t, examCategory: newName } : t
    );
    const nextOff = offlineResults.map((r) =>
      r.examCategory === oldName ? { ...r, examCategory: newName } : r
    );

    setAppConfig(nextCfg);
    setCourses(nextCourses);
    setClasses(nextClasses);
    setLiveSessions(nextLives);
    setNotes(nextNotes);
    setTests(nextTests);
    setOfflineResults(nextOff);

    runAdminCloudWrite(async () => {
      await cloudUpsertDoc('academy_settings', 'main', serializeAppSettings(nextCfg));
      await Promise.all([
        ...nextCourses.map((c, idx) => cloudUpsertDoc('courses', c.id, serializeCourse(c, idx))),
        ...nextClasses.map((c, idx) =>
          cloudUpsertDoc('classes', c.id, serializeRecordedClass(c, idx))
        ),
        ...nextLives.map((s, idx) =>
          cloudUpsertDoc('live_sessions', s.id, serializeLiveSession(s, idx))
        ),
        ...nextNotes.map((n, idx) => cloudUpsertDoc('notes', n.id, serializeStudyNote(n, idx))),
        ...nextTests.map((t, idx) => cloudUpsertDoc('tests', t.id, serializeTestSeries(t, idx))),
        ...nextOff.map((r, idx) =>
          cloudUpsertDoc('offline_results', r.id, serializeOfflineResult(r, idx))
        ),
      ]);
    });
  };

  const handleResetAllData = () => {
    localStorage.removeItem(APP_DATA_STORAGE_KEY);
    setAppConfig(INITIAL_APP_CONFIG);
    setHeroSlides(INITIAL_HERO_SLIDES);
    setTopperPosters(INITIAL_TOPPER_POSTERS);
    setProfile(INITIAL_PROFILE);
    setManagedUsers(INITIAL_MANAGED_USERS);
    setCourses(INITIAL_COURSES);
    setClasses(INITIAL_CLASSES);
    setNotes(INITIAL_NOTES);
    setLiveSessions(INITIAL_LIVE_SESSIONS);
    setTests(INITIAL_TESTS);
    setQuizQuestions(TEST_QUESTIONS);
    setResults(INITIAL_RESULTS);
    setOfflineResults(INITIAL_OFFLINE_RESULTS);
    setPayments(INITIAL_PAYMENTS);
    setHomework(INITIAL_HOMEWORK);
    setNotices(INITIAL_NOTICES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setTickets(INITIAL_TICKETS);
    runAdminCloudWrite(() =>
      pushFullDatasetToCloud({
        appConfig: INITIAL_APP_CONFIG,
        heroSlides: INITIAL_HERO_SLIDES,
        topperPosters: INITIAL_TOPPER_POSTERS,
        offlineResults: INITIAL_OFFLINE_RESULTS,
        courses: INITIAL_COURSES,
        classes: INITIAL_CLASSES,
        notes: INITIAL_NOTES,
        liveSessions: INITIAL_LIVE_SESSIONS,
        tests: INITIAL_TESTS,
        quizQuestions: TEST_QUESTIONS,
        homework: INITIAL_HOMEWORK,
        notices: INITIAL_NOTICES,
        notifications: INITIAL_NOTIFICATIONS,
        results: INITIAL_RESULTS,
        managedUsers: INITIAL_MANAGED_USERS,
        payments: INITIAL_PAYMENTS,
        tickets: INITIAL_TICKETS,
      })
    );
  };

  const handleMoveHeroSlide = (id: string, dir: 'up' | 'down') => {
    setHeroSlides((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      if (idx === -1) return prev;
      const targetIdx = dir === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(idx, 1);
      next.splice(targetIdx, 0, moved);
      runAdminCloudWrite(() =>
        cloudReplaceCollection('hero_slides', next, serializeHeroSlide)
      );
      return next;
    });
  };

  const sharedAdminProps = {
    lang,
    appConfig,
    onUpdateAppConfig: (next: AppConfig) => {
      setAppConfig(next);
      runAdminCloudWrite(() =>
        cloudUpsertDoc('academy_settings', 'main', serializeAppSettings(next))
      );
    },
    profile,
    onUpdateProfile: setProfile,
    managedUsers,
    onAddUser: (user: ManagedUser) => {
      setManagedUsers((prev) => [user, ...prev]);
      runAdminCloudWrite(() =>
        cloudUpsertDoc('managed_users', user.id, serializeManagedUser(user, -Date.now()))
      );
    },
    onUpdateUser: (updated: ManagedUser) => {
      const order =
        (updated as ManagedUser & { order?: number }).order ??
        Math.max(0, managedUsers.findIndex((u) => u.id === updated.id));
      setManagedUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      runAdminCloudWrite(() =>
        cloudUpsertDoc('managed_users', updated.id, serializeManagedUser(updated, order))
      );
    },
    onToggleUserFee: (id: string) => {
      const idx = managedUsers.findIndex((u) => u.id === id);
      if (idx === -1) return;
      const target = managedUsers[idx];
      const order = (target as ManagedUser & { order?: number }).order ?? idx;
      const next: ManagedUser = {
        ...target,
        feeStatus: target.feeStatus === 'Paid' ? 'Pending' : 'Paid',
      };
      setManagedUsers((prev) => prev.map((u) => (u.id === id ? next : u)));
      runAdminCloudWrite(() =>
        cloudUpsertDoc('managed_users', next.id, serializeManagedUser(next, order))
      );
    },
    onToggleUserActive: (id: string) => {
      const idx = managedUsers.findIndex((u) => u.id === id);
      if (idx === -1) return;
      const target = managedUsers[idx];
      const order = (target as ManagedUser & { order?: number }).order ?? idx;
      const next: ManagedUser = { ...target, active: !target.active };
      setManagedUsers((prev) => prev.map((u) => (u.id === id ? next : u)));
      runAdminCloudWrite(() =>
        cloudUpsertDoc('managed_users', next.id, serializeManagedUser(next, order))
      );
    },
    onDeleteUser: (id: string) => {
      setManagedUsers((prev) => prev.filter((u) => u.id !== id));
      runAdminCloudWrite(() => cloudDeleteDoc('managed_users', id));
    },
    courses,
    onAddCourse: (course: Course) => {
      setCourses((prev) => [course, ...prev]);
      runAdminCloudWrite(() =>
        cloudUpsertDoc('courses', course.id, serializeCourse(course, -Date.now()))
      );
    },
    onUpdateCourse: (updated: Course) => {
      const order =
        (updated as Course & { order?: number }).order ??
        Math.max(0, courses.findIndex((c) => c.id === updated.id));
      setCourses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      runAdminCloudWrite(() =>
        cloudUpsertDoc('courses', updated.id, serializeCourse(updated, order))
      );
    },
    onToggleCourseEnrolled: (id: string) => {
      const idx = courses.findIndex((c) => c.id === id);
      if (idx === -1) return;
      const target = courses[idx];
      const order = (target as Course & { order?: number }).order ?? idx;
      const next: Course = { ...target, enrolled: !target.enrolled };
      setCourses((prev) => prev.map((c) => (c.id === id ? next : c)));
      runAdminCloudWrite(() =>
        cloudUpsertDoc('courses', next.id, serializeCourse(next, order))
      );
    },
    onDeleteCourse: (id: string) => {
      setCourses((prev) => prev.filter((c) => c.id !== id));
      runAdminCloudWrite(() => cloudDeleteDoc('courses', id));
    },
    heroSlides,
    onAddHeroSlide: (slide: HeroCourseSlide) => {
      setHeroSlides((prev) => [...prev, slide]);
      runAdminCloudWrite(() =>
        cloudUpsertDoc('hero_slides', slide.id, serializeHeroSlide(slide, Date.now()))
      );
    },
    onUpdateHeroSlide: (updated: HeroCourseSlide) => {
      const idx = heroSlides.findIndex((s) => s.id === updated.id);
      setHeroSlides((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      runAdminCloudWrite(() =>
        cloudUpsertDoc('hero_slides', updated.id, serializeHeroSlide(updated, Math.max(0, idx)))
      );
    },
    onDeleteHeroSlide: (id: string) => {
      if (heroSlides.length <= 1) return;
      setHeroSlides((prev) => prev.filter((s) => s.id !== id));
      runAdminCloudWrite(() => cloudDeleteDoc('hero_slides', id));
    },
    onMoveHeroSlide: handleMoveHeroSlide,
    onResetHeroSlides: () => {
      setHeroSlides(INITIAL_HERO_SLIDES);
      runAdminCloudWrite(() =>
        cloudReplaceCollection('hero_slides', INITIAL_HERO_SLIDES, serializeHeroSlide)
      );
    },
    topperPosters,
    onAddTopperPoster: (poster: TopperPosterSlide) => {
      setTopperPosters((prev) => [...prev, poster]);
      runAdminCloudWrite(() =>
        cloudUpsertDoc('topper_posters', poster.id, serializeTopperPoster(poster, Date.now()))
      );
    },
    onUpdateTopperPoster: (updated: TopperPosterSlide) => {
      const idx = topperPosters.findIndex((p) => p.id === updated.id);
      setTopperPosters((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      runAdminCloudWrite(() =>
        cloudUpsertDoc('topper_posters', updated.id, serializeTopperPoster(updated, Math.max(0, idx)))
      );
    },
    onDeleteTopperPoster: (id: string) => {
      if (topperPosters.length <= 1) return;
      setTopperPosters((prev) => prev.filter((p) => p.id !== id));
      runAdminCloudWrite(() => cloudDeleteDoc('topper_posters', id));
    },
    onResetTopperPosters: () => {
      setTopperPosters(INITIAL_TOPPER_POSTERS);
      runAdminCloudWrite(() =>
        cloudReplaceCollection('topper_posters', INITIAL_TOPPER_POSTERS, serializeTopperPoster)
      );
    },
    classes,
    onAddClass: (cls: RecordedClass) => {
      setClasses((prev) => [cls, ...prev]);
      runAdminCloudWrite(() =>
        cloudUpsertDoc('classes', cls.id, serializeRecordedClass(cls, -Date.now()))
      );
    },
    onUpdateClass: (updated: RecordedClass) => {
      const order =
        (updated as RecordedClass & { order?: number }).order ??
        Math.max(0, classes.findIndex((c) => c.id === updated.id));
      setClasses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      runAdminCloudWrite(() =>
        cloudUpsertDoc('classes', updated.id, serializeRecordedClass(updated, order))
      );
    },
    onDeleteClass: (id: string) => {
      setClasses((prev) => prev.filter((c) => c.id !== id));
      runAdminCloudWrite(() => cloudDeleteDoc('classes', id));
    },
    liveSessions,
    onAddLiveSession: (session: LiveSession) => {
      setLiveSessions((prev) => [session, ...prev]);
      runAdminCloudWrite(() =>
        cloudUpsertDoc('live_sessions', session.id, serializeLiveSession(session, -Date.now()))
      );
    },
    onUpdateLiveSession: (updated: LiveSession) => {
      const order =
        (updated as LiveSession & { order?: number }).order ??
        Math.max(0, liveSessions.findIndex((s) => s.id === updated.id));
      setLiveSessions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      runAdminCloudWrite(() =>
        cloudUpsertDoc('live_sessions', updated.id, serializeLiveSession(updated, order))
      );
    },
    onCycleLiveStatus: (id: string) => {
      const idx = liveSessions.findIndex((s) => s.id === id);
      if (idx === -1) return;
      const target = liveSessions[idx];
      const order = (target as LiveSession & { order?: number }).order ?? idx;
      const nextStatus: LiveSession['status'] =
        target.status === 'upcoming' ? 'live' : target.status === 'live' ? 'completed' : 'upcoming';
      const next: LiveSession = { ...target, status: nextStatus };
      setLiveSessions((prev) => prev.map((s) => (s.id === id ? next : s)));
      runAdminCloudWrite(() =>
        cloudUpsertDoc('live_sessions', next.id, serializeLiveSession(next, order))
      );
    },
    onDeleteLiveSession: (id: string) => {
      setLiveSessions((prev) => prev.filter((s) => s.id !== id));
      runAdminCloudWrite(() => cloudDeleteDoc('live_sessions', id));
    },
    notes,
    onAddNote: (note: StudyNote) => {
      setNotes((prev) => [note, ...prev]);
      runAdminCloudWrite(() =>
        cloudUpsertDoc('notes', note.id, serializeStudyNote(note, -Date.now()))
      );
    },
    onUpdateNote: (updated: StudyNote) => {
      const order =
        (updated as StudyNote & { order?: number }).order ??
        Math.max(0, notes.findIndex((n) => n.id === updated.id));
      setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
      runAdminCloudWrite(() =>
        cloudUpsertDoc('notes', updated.id, serializeStudyNote(updated, order))
      );
    },
    onDeleteNote: (id: string) => {
      setNotes((prev) => prev.filter((n) => n.id !== id));
      runAdminCloudWrite(() => cloudDeleteDoc('notes', id));
    },
    tests,
    onAddTestSeries: (test: TestSeries) => {
      setTests((prev) => [test, ...prev]);
      runAdminCloudWrite(() =>
        cloudUpsertDoc('tests', test.id, serializeTestSeries(test, -Date.now()))
      );
    },
    onUpdateTestSeries: (updated: TestSeries) => {
      const order =
        (updated as TestSeries & { order?: number }).order ??
        Math.max(0, tests.findIndex((t) => t.id === updated.id));
      setTests((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      runAdminCloudWrite(() =>
        cloudUpsertDoc('tests', updated.id, serializeTestSeries(updated, order))
      );
    },
    onDeleteTestSeries: (id: string) => {
      setTests((prev) => prev.filter((t) => t.id !== id));
      runAdminCloudWrite(() => cloudDeleteDoc('tests', id));
    },
    quizQuestions,
    onAddQuestion: handleAddQuestion,
    onAddQuestionsBatch: handleAddQuestionsBatch,
    onUpdateQuestion: handleUpdateQuestion,
    onDeleteQuestion: handleDeleteQuestion,
    results,
    onAddResult: (res: ExamResult) => {
      setResults((prev) => [res, ...prev]);
      runAdminCloudWrite(() =>
        cloudUpsertDoc('exam_results', res.id, serializeExamResult(res, -Date.now()))
      );
    },
    onUpdateResult: (updated: ExamResult) => {
      const order =
        (updated as ExamResult & { order?: number }).order ??
        Math.max(0, results.findIndex((r) => r.id === updated.id));
      setResults((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      runAdminCloudWrite(() =>
        cloudUpsertDoc('exam_results', updated.id, serializeExamResult(updated, order))
      );
    },
    onDeleteResult: (id: string) => {
      setResults((prev) => prev.filter((r) => r.id !== id));
      runAdminCloudWrite(() => cloudDeleteDoc('exam_results', id));
    },
    offlineResults,
    onAddOfflineResult: (res: OfflineExamResult) => {
      setOfflineResults((prev) => [res, ...prev]);
      runAdminCloudWrite(() =>
        cloudUpsertDoc('offline_results', res.id, serializeOfflineResult(res, -Date.now()))
      );
    },
    onAddOfflineResultsBatch: (items: OfflineExamResult[]) => {
      setOfflineResults((prev) => [...items, ...prev]);
      runAdminCloudWrite(async () => {
        const base = -Date.now();
        await Promise.all(
          items.map((item, idx) =>
            cloudUpsertDoc('offline_results', item.id, serializeOfflineResult(item, base + idx))
          )
        );
      });
    },
    onUpdateOfflineResult: (updated: OfflineExamResult) => {
      const order =
        (updated as OfflineExamResult & { order?: number }).order ??
        Math.max(0, offlineResults.findIndex((r) => r.id === updated.id));
      setOfflineResults((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      runAdminCloudWrite(() =>
        cloudUpsertDoc('offline_results', updated.id, serializeOfflineResult(updated, order))
      );
    },
    onDeleteOfflineResult: (id: string) => {
      setOfflineResults((prev) => prev.filter((r) => r.id !== id));
      runAdminCloudWrite(() => cloudDeleteDoc('offline_results', id));
    },
    homework,
    onAddHomework: (hw: HomeworkItem) => {
      setHomework((prev) => [hw, ...prev]);
      runAdminCloudWrite(() =>
        cloudUpsertDoc('homework', hw.id, serializeHomeworkItem(hw, -Date.now()))
      );
    },
    onUpdateHomework: (updated: HomeworkItem) => {
      const order =
        (updated as HomeworkItem & { order?: number }).order ??
        Math.max(0, homework.findIndex((hw) => hw.id === updated.id));
      setHomework((prev) => prev.map((hw) => (hw.id === updated.id ? updated : hw)));
      runAdminCloudWrite(() =>
        cloudUpsertDoc('homework', updated.id, serializeHomeworkItem(updated, order))
      );
    },
    onDeleteHomework: (id: string) => {
      setHomework((prev) => prev.filter((hw) => hw.id !== id));
      runAdminCloudWrite(() => cloudDeleteDoc('homework', id));
    },
    notices,
    onPublishNotice: (notice: NoticeItem) => {
      setNotices((prev) => [notice, ...prev]);
      runAdminCloudWrite(() =>
        cloudUpsertDoc('notices', notice.id, serializeNoticeItem(notice, -Date.now()))
      );
    },
    onUpdateNotice: (updated: NoticeItem) => {
      const order =
        (updated as NoticeItem & { order?: number }).order ??
        Math.max(0, notices.findIndex((n) => n.id === updated.id));
      setNotices((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
      runAdminCloudWrite(() =>
        cloudUpsertDoc('notices', updated.id, serializeNoticeItem(updated, order))
      );
    },
    onToggleNoticePin: (id: string) => {
      const idx = notices.findIndex((n) => n.id === id);
      if (idx === -1) return;
      const target = notices[idx];
      const order = (target as NoticeItem & { order?: number }).order ?? idx;
      const next: NoticeItem = { ...target, pinned: !target.pinned };
      setNotices((prev) => prev.map((n) => (n.id === id ? next : n)));
      runAdminCloudWrite(() =>
        cloudUpsertDoc('notices', next.id, serializeNoticeItem(next, order))
      );
    },
    onDeleteNotice: (id: string) => {
      setNotices((prev) => prev.filter((n) => n.id !== id));
      runAdminCloudWrite(() => cloudDeleteDoc('notices', id));
    },
    notifications,
    onAddNotification: (notif: NotificationItem) => {
      setNotifications((prev) => [notif, ...prev]);
      runAdminCloudWrite(() =>
        cloudUpsertDoc('notifications', notif.id, serializeNotificationItem(notif, -Date.now()))
      );
    },
    onUpdateNotification: (updated: NotificationItem) => {
      const order =
        (updated as NotificationItem & { order?: number }).order ??
        Math.max(0, notifications.findIndex((nf) => nf.id === updated.id));
      setNotifications((prev) => prev.map((nf) => (nf.id === updated.id ? updated : nf)));
      runAdminCloudWrite(() =>
        cloudUpsertDoc('notifications', updated.id, serializeNotificationItem(updated, order))
      );
    },
    onDeleteNotification: (id: string) => {
      setNotifications((prev) => prev.filter((nf) => nf.id !== id));
      runAdminCloudWrite(() => cloudDeleteDoc('notifications', id));
    },
    tickets,
    onAddTicket: (ticket: SupportTicket) => {
      setTickets((prev) => [ticket, ...prev]);
      runAdminCloudWrite(() =>
        cloudUpsertDoc('tickets', ticket.id, serializeSupportTicket(ticket, -Date.now()))
      );
    },
    onUpdateTicket: (updated: SupportTicket) => {
      const order =
        (updated as SupportTicket & { order?: number }).order ??
        Math.max(0, tickets.findIndex((t) => t.id === updated.id));
      setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      runAdminCloudWrite(() =>
        cloudUpsertDoc('tickets', updated.id, serializeSupportTicket(updated, order))
      );
    },
    onToggleTicketStatus: (id: string) => {
      const idx = tickets.findIndex((t) => t.id === id);
      if (idx === -1) return;
      const target = tickets[idx];
      const order = (target as SupportTicket & { order?: number }).order ?? idx;
      const next: SupportTicket = {
        ...target,
        status: target.status === 'Open' ? 'Resolved' : 'Open',
      };
      setTickets((prev) => prev.map((t) => (t.id === id ? next : t)));
      runAdminCloudWrite(() =>
        cloudUpsertDoc('tickets', next.id, serializeSupportTicket(next, order))
      );
    },
    onDeleteTicket: (id: string) => {
      setTickets((prev) => prev.filter((t) => t.id !== id));
      runAdminCloudWrite(() => cloudDeleteDoc('tickets', id));
    },
    onRenameCategory: handleRenameCategory,
    payments,
    onAddPayment: (rec: PaymentRecord) => {
      setPayments((prev) => [rec, ...prev]);
      runAdminCloudWrite(() =>
        cloudUpsertDoc('payments', rec.id, serializePaymentRecord(rec, -Date.now()))
      );
    },
    onUpdatePayment: (updated: PaymentRecord) => {
      const order =
        (updated as PaymentRecord & { order?: number }).order ??
        Math.max(0, payments.findIndex((p) => p.id === updated.id));
      setPayments((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      runAdminCloudWrite(() =>
        cloudUpsertDoc('payments', updated.id, serializePaymentRecord(updated, order))
      );
    },
    onDeletePayment: (id: string) => {
      setPayments((prev) => prev.filter((p) => p.id !== id));
      runAdminCloudWrite(() => cloudDeleteDoc('payments', id));
    },
    onResetAllData: handleResetAllData,
    firebaseUserEmail: firebaseUser?.email ?? null,
    firebaseUserUid: firebaseUser?.uid ?? null,
    isFirebaseAdmin,
    isPrimaryFirebaseAdmin,
    cloudSeeded,
    cloudSyncWarning,
    unsyncedLocalCount,
    onGoogleAdminSignIn: handleGoogleAdminSignIn,
    onGoogleAdminSignOut: handleGoogleAdminSignOut,
    onForceSyncToCloud: handleForceSyncToCloud,
    authorizedCoAdmins,
    onAuthorizeCoAdmin: handleAuthorizeCoAdmin,
    onRevokeCoAdmin: handleRevokeCoAdmin,
    loginUsers,
    primaryAdminEmail: PRIMARY_ADMIN_EMAIL,
    onToggleBlockLoginUser: handleToggleBlockLoginUser,
    onDeleteLoginUser: handleDeleteLoginUser,
  };

  // Auth routes render standalone full-screen curved royal indigo design
  if (route === 'login' || route === 'signup') {
    return (
      <AuthPages
        mode={route}
        lang={lang}
        isLoggedIn={isLoggedIn}
        authSession={authSession}
        isFirebaseAdmin={isFirebaseAdmin}
        authBlockNotice={authBlockNotice}
        onClearBlockNotice={() => setAuthBlockNotice('')}
        onNavigate={navigate}
        onAuthSuccess={handleAuthSuccess}
        onGoogleLogin={handleGoogleLogin}
        onLogout={handleLogout}
      />
    );
  }

  // Hidden Admin Gate renders standalone when locked (no public app navigation leak)
  if (route === 'admin' && !adminUnlocked) {
    return (
      <AdminPage
        {...sharedAdminProps}
        isUnlocked={false}
        onUnlock={() => {
          setAdminUnlocked(true);
          setRole('admin');
        }}
        onLockAndExit={() => {
          setAdminUnlocked(false);
          setRole('student');
          navigate('index');
        }}
      />
    );
  }

  return (
    <PortalLayout
      currentRoute={route}
      lang={lang}
      setLang={setLang}
      appConfig={appConfig}
      role={role}
      profile={profile}
      isLoggedIn={isLoggedIn}
      authSession={authSession}
      isFirebaseAdmin={isFirebaseAdmin}
      unreadNotifications={unreadNotifications}
      onNavigate={navigate}
      onLogout={handleLogout}
    >
      {route === 'index' && (
        <HomePage
          lang={lang}
          setLang={setLang}
          appConfig={appConfig}
          heroSlides={heroSlides}
          topperPosters={topperPosters}
          courses={courses}
          classes={classes}
          liveSessions={liveSessions}
          notices={notices}
          offlineResults={offlineResults}
          onAddOfflineResult={(res) => {
            setOfflineResults((prev) => [res, ...prev]);
            runAdminCloudWrite(() =>
              cloudUpsertDoc('offline_results', res.id, serializeOfflineResult(res, -Date.now()))
            );
          }}
          onNavigate={navigate}
          onSelectCourseToBuy={(id) => setSelectedCourseToBuy(id)}
        />
      )}

      {route === 'dashboard' && (
        <DashboardPage
          lang={lang}
          profile={profile}
          isLoggedIn={isLoggedIn}
          authSession={authSession}
          isFirebaseAdmin={isFirebaseAdmin}
          courses={courses}
          classes={classes}
          liveSessions={liveSessions}
          homework={homework}
          results={results}
          notices={notices}
          onUpdatePhoto={handleUpdateStudentPhoto}
          onNavigate={navigate}
        />
      )}

      {route === 'classes' && (
        <ClassesPage
          lang={lang}
          classes={classes}
          onToggleBookmark={handleToggleBookmark}
          onMarkWatched={handleMarkWatched}
          onNavigate={navigate}
        />
      )}

      {route === 'courses' && (
        <CoursesPage
          lang={lang}
          courses={courses}
          categories={appConfig.categories}
          onNavigate={navigate}
          onSelectCourseToBuy={(id) => setSelectedCourseToBuy(id)}
        />
      )}

      {route === 'notes' && <NotesPage lang={lang} notes={notes} />}

      {route === 'live' && (
        <LiveClassesPage
          lang={lang}
          liveSessions={liveSessions}
          onToggleReminder={handleToggleReminder}
        />
      )}

      {route === 'test' && (
        <OnlineTestPage
          lang={lang}
          tests={tests}
          onSubmitTest={handleSubmitTest}
          onNavigate={navigate}
        />
      )}

      {route === 'quiz' && (
        <DailyQuizPage
          lang={lang}
          questions={quizQuestions}
          categories={appConfig.categories}
          onNavigate={navigate}
        />
      )}

      {route === 'result' && (
        <ResultPage
          lang={lang}
          profile={profile}
          results={results}
          offlineResults={offlineResults}
          topperPosters={topperPosters}
          categories={appConfig.categories}
          initialCategory={sharedResultCategory}
          onAddOfflineResult={(res) => {
            setOfflineResults((prev) => [res, ...prev]);
            runAdminCloudWrite(() =>
              cloudUpsertDoc('offline_results', res.id, serializeOfflineResult(res, -Date.now()))
            );
          }}
          onNavigate={navigate}
        />
      )}

      {route === 'progress' && (
        <ProgressPage lang={lang} profile={profile} classes={classes} results={results} />
      )}

      {route === 'homework' && (
        <HomeworkPage lang={lang} homework={homework} onSubmitHomework={handleSubmitHomework} />
      )}

      {route === 'notice' && <NoticePage lang={lang} notices={notices} />}

      {route === 'search' && (
        <SearchPage
          lang={lang}
          courses={courses}
          classes={classes}
          notes={notes}
          tests={tests}
          onNavigate={navigate}
        />
      )}

      {route === 'profile' && (
        <ProfilePage
          lang={lang}
          appConfig={appConfig}
          profile={profile}
          isLoggedIn={isLoggedIn}
          authSession={authSession}
          isFirebaseAdmin={isFirebaseAdmin}
          courses={courses}
          payments={payments}
          onUpdateProfile={setProfile}
          onUpdatePhoto={handleUpdateStudentPhoto}
          onNavigate={navigate}
          onLogout={handleLogout}
        />
      )}

      {route === 'teacher' && (
        <TeacherPage
          lang={lang}
          categories={appConfig.categories}
          isFirebaseAdmin={isFirebaseAdmin}
          cloudSyncWarning={cloudSyncWarning}
          onGoogleAdminSignIn={handleGoogleAdminSignIn}
          onAddClass={(cls) => {
            setClasses((prev) => [cls, ...prev]);
            runAdminCloudWrite(() =>
              cloudUpsertDoc('classes', cls.id, serializeRecordedClass(cls, -Date.now()))
            );
          }}
          onAddNote={(note) => {
            setNotes((prev) => [note, ...prev]);
            runAdminCloudWrite(() =>
              cloudUpsertDoc('notes', note.id, serializeStudyNote(note, -Date.now()))
            );
          }}
          onAddHomework={(hw) => {
            setHomework((prev) => [hw, ...prev]);
            runAdminCloudWrite(() =>
              cloudUpsertDoc('homework', hw.id, serializeHomeworkItem(hw, -Date.now()))
            );
          }}
          onAddOfflineResult={(res) => {
            setOfflineResults((prev) => [res, ...prev]);
            runAdminCloudWrite(() =>
              cloudUpsertDoc('offline_results', res.id, serializeOfflineResult(res, -Date.now()))
            );
          }}
        />
      )}

      {route === 'admin' && adminUnlocked && (
        <AdminPage
          {...sharedAdminProps}
          isUnlocked={true}
          onUnlock={() => setAdminUnlocked(true)}
          onLockAndExit={() => {
            setAdminUnlocked(false);
            setRole('student');
            navigate('index');
          }}
        />
      )}

      {route === 'subscription' && (
        <SubscriptionPage
          lang={lang}
          appConfig={appConfig}
          profile={profile}
          courses={courses}
          payments={payments}
          selectedCourseId={selectedCourseToBuy}
          onSelectCourse={setSelectedCourseToBuy}
          onEnrollCourse={handleEnrollCourse}
          onRecordPayment={handleRecordPayment}
          onNavigate={navigate}
        />
      )}

      {route === 'notifications' && (
        <NotificationsPage
          lang={lang}
          notifications={notifications}
          onMarkAllRead={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
          onMarkReadAndGo={(id, targetRoute) => {
            setNotifications((prev) =>
              prev.map((n) => (n.id === id ? { ...n, read: true } : n))
            );
            navigate(targetRoute);
          }}
        />
      )}

      {route === 'support' && (
        <SupportPage
          lang={lang}
          appConfig={appConfig}
          tickets={tickets}
          onCreateTicket={(ticket) => setTickets((prev) => [ticket, ...prev])}
        />
      )}

      {(() => {
        if (sharedViewerDismissed) return null;
        if (!sharedParams.resultId && !sharedParams.decodedResult) return null;
        const matched = sharedParams.resultId
          ? offlineResults.find((r) => r.id === sharedParams.resultId)
          : undefined;
        const target = matched || sharedParams.decodedResult;
        if (!target) return null;

        return (
          <OfflineResultViewerModal
            lang={lang}
            result={target}
            initialTab={
              target.subjectMarks && target.subjectMarks.length > 0
                ? 'marksheet'
                : target.answerPaperUrl
                  ? 'anspaper'
                  : undefined
            }
            onClose={() => {
              setSharedViewerDismissed(true);
              if (typeof window !== 'undefined' && window.location.search) {
                window.history.replaceState({}, '', window.location.pathname);
              }
            }}
          />
        );
      })()}
    </PortalLayout>
  );
}
