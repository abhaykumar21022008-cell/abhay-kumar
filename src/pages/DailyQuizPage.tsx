import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Bookmark,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  GraduationCap,
  Languages,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Shuffle,
  Sparkles,
  Trophy,
  Wand2,
  XCircle,
} from 'lucide-react';
import { LanguageMode, McqQuestion, PageRoute } from '../types/academy';

interface DailyQuizPageProps {
  lang: LanguageMode;
  questions: McqQuestion[];
  categories: string[];
  onNavigate?: (route: PageRoute) => void;
}

interface DailyAttemptRecord {
  key: string; // `${dateKey}::${classKey}`
  dateKey: string;
  classKey: string;
  score: number;
  total: number;
  accuracy: number;
  timeSpentSec: number;
  completedAt: string;
}

const QUIZ_HISTORY_KEY = 'gd_daily_quiz_history_v1';
const QUIZ_BOOKMARKS_KEY = 'gd_quiz_bookmarks_v1';

function getTodayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function shiftIso(baseIso: string, deltaDays: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + deltaDays);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function formatDateLabel(isoDate: string, isHi: boolean, todayIso: string): { main: string; sub: string } {
  if (isoDate === 'ALL') {
    return {
      main: isHi ? 'सभी दिन (All Days)' : 'All Days Archive',
      sub: isHi ? 'सभी तारीखों के प्रश्न' : 'Questions from all dates',
    };
  }
  const yesterdayIso = shiftIso(todayIso, -1);
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const dayNamesHi = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
  const dayNamesEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const formatted = `${d} ${monthNames[(m || 1) - 1] || ''} ${y}`;
  const weekday = isHi ? dayNamesHi[dt.getDay()] : dayNamesEn[dt.getDay()];
  if (isoDate === todayIso) {
    return { main: isHi ? `आज · ${formatted}` : `Today · ${formatted}`, sub: weekday };
  }
  if (isoDate === yesterdayIso) {
    return { main: isHi ? `कल · ${formatted}` : `Yesterday · ${formatted}`, sub: weekday };
  }
  return { main: formatted, sub: weekday };
}

function loadHistory(): DailyAttemptRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(QUIZ_HISTORY_KEY);
    return raw ? (JSON.parse(raw) as DailyAttemptRecord[]) : [];
  } catch {
    return [];
  }
}

function loadBookmarks(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(QUIZ_BOOKMARKS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function shuffleList<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const DailyQuizPage: React.FC<DailyQuizPageProps> = ({
  lang,
  questions,
  categories,
}) => {
  const [quizLang, setQuizLang] = useState<LanguageMode>(lang);
  const isHi = quizLang === 'hi';
  const todayIso = useMemo(() => getTodayIso(), []);

  useEffect(() => {
    setQuizLang(lang);
  }, [lang]);

  // Persistent history & bookmarks
  const [history, setHistory] = useState<DailyAttemptRecord[]>(() => loadHistory());
  const [bookmarks, setBookmarks] = useState<string[]>(() => loadBookmarks());

  useEffect(() => {
    try {
      localStorage.setItem(QUIZ_HISTORY_KEY, JSON.stringify(history.slice(0, 120)));
    } catch {
      // ignore storage quota errors
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(QUIZ_BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore
    }
  }, [bookmarks]);

  // Lobby Filters & Options
  const [selectedClass, setSelectedClass] = useState<string>('ALL');
  const [selectedDate, setSelectedDate] = useState<string>('ALL');
  const [selectedSubject, setSelectedSubject] = useState<string>('ALL');
  const [timerMode, setTimerMode] = useState<'per_question' | 'full' | 'practice'>('per_question');
  const [quizStyle, setQuizStyle] = useState<'instant' | 'exam'>('instant');
  const [shuffleOnStart, setShuffleOnStart] = useState<boolean>(false);
  const [onlyBookmarked, setOnlyBookmarked] = useState<boolean>(false);

  // Active Quiz State
  const [phase, setPhase] = useState<'lobby' | 'active' | 'summary'>('lobby');
  const [sessionQuestions, setSessionQuestions] = useState<McqQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [paused, setPaused] = useState(false);
  const [lifelinesLeft, setLifelinesLeft] = useState(2);
  const [hiddenOptionsMap, setHiddenOptionsMap] = useState<Record<string, number[]>>({});

  // All class options (configured categories + any class appearing in questions)
  const classOptions = useMemo(() => {
    const set = new Set<string>(categories);
    questions.forEach((q) => {
      if (q.examCategory) set.add(q.examCategory);
    });
    return Array.from(set);
  }, [categories, questions]);

  // Questions matching selected class (or all)
  const classFiltered = useMemo(() => {
    return questions.filter((q) => {
      if (onlyBookmarked && !bookmarks.includes(q.id)) return false;
      if (selectedClass === 'ALL') return true;
      return (q.examCategory || 'Class 10') === selectedClass;
    });
  }, [questions, selectedClass, onlyBookmarked, bookmarks]);

  // Available dates from questions (always include Today + any dates in questions, sorted newest first)
  const availableDates = useMemo(() => {
    const dateSet = new Set<string>([todayIso]);
    classFiltered.forEach((q) => {
      if (q.quizDate && /^\d{4}-\d{2}-\d{2}$/.test(q.quizDate)) {
        dateSet.add(q.quizDate);
      }
    });
    return Array.from(dateSet).sort((a, b) => b.localeCompare(a));
  }, [classFiltered, todayIso]);

  // Available subjects for selected class + date
  const availableSubjects = useMemo(() => {
    const set = new Set<string>();
    classFiltered.forEach((q) => {
      if (selectedDate !== 'ALL' && (q.quizDate || todayIso) !== selectedDate) return;
      if (q.subject) set.add(q.subject);
    });
    return Array.from(set);
  }, [classFiltered, selectedDate, todayIso]);

  // Reset subject filter when unavailable
  useEffect(() => {
    if (selectedSubject !== 'ALL' && !availableSubjects.includes(selectedSubject)) {
      setSelectedSubject('ALL');
    }
  }, [availableSubjects, selectedSubject]);

  // Final filtered list ready to start
  const readyQuestions = useMemo(() => {
    return classFiltered.filter((q) => {
      const qDate = q.quizDate || todayIso;
      if (selectedDate !== 'ALL' && qDate !== selectedDate) return false;
      if (selectedSubject !== 'ALL' && q.subject !== selectedSubject) return false;
      return true;
    });
  }, [classFiltered, selectedDate, selectedSubject, todayIso]);

  // Calculate Daily Streak
  const streakCount = useMemo(() => {
    if (history.length === 0) return 0;
    const playedDates = new Set(history.map((h) => h.dateKey).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)));
    let streak = 0;
    let cursor = playedDates.has(todayIso) ? todayIso : shiftIso(todayIso, -1);
    while (playedDates.has(cursor)) {
      streak += 1;
      cursor = shiftIso(cursor, -1);
    }
    return streak;
  }, [history, todayIso]);

  // Timer tick during active quiz
  useEffect(() => {
    if (phase !== 'active' || paused) return;
    const timer = setInterval(() => {
      setElapsedSeconds((e) => e + 1);
      if (timerMode !== 'practice') {
        setSecondsLeft((s) => Math.max(0, s - 1));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, paused, timerMode]);

  // Handle countdown reaching 0 (auto-advance or auto-submit on last question / full timer)
  useEffect(() => {
    if (phase !== 'active' || secondsLeft !== 0) return;
    if (timerMode === 'full') {
      finishQuiz();
    } else if (timerMode === 'per_question') {
      if (currentIdx < sessionQuestions.length - 1) {
        setCurrentIdx((idx) => idx + 1);
        setSecondsLeft(30);
      } else {
        finishQuiz();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, phase, timerMode, currentIdx, sessionQuestions.length]);

  const formatTimer = (total: number) => {
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleStartQuiz = (overrideDate?: string, overrideClass?: string) => {
    const targetDate = overrideDate ?? selectedDate;
    const targetClass = overrideClass ?? selectedClass;
    if (overrideDate !== undefined) setSelectedDate(overrideDate);
    if (overrideClass !== undefined) setSelectedClass(overrideClass);

    const list = questions.filter((q) => {
      if (onlyBookmarked && !bookmarks.includes(q.id)) return false;
      if (targetClass !== 'ALL' && (q.examCategory || 'Class 10') !== targetClass) return false;
      const qDate = q.quizDate || todayIso;
      if (targetDate !== 'ALL' && qDate !== targetDate) return false;
      if (selectedSubject !== 'ALL' && q.subject !== selectedSubject) return false;
      return true;
    });

    if (list.length === 0) return;

    const prepared = shuffleOnStart ? shuffleList(list) : list;
    setSessionQuestions(prepared);
    setSelectedAnswers({});
    setHiddenOptionsMap({});
    setLifelinesLeft(2);
    setCurrentIdx(0);
    setElapsedSeconds(0);
    setPaused(false);
    setSecondsLeft(
      timerMode === 'per_question'
        ? 30
        : timerMode === 'full'
          ? Math.max(60, prepared.length * 45)
          : 0
    );
    setPhase('active');
  };

  const finishQuiz = () => {
    if (sessionQuestions.length === 0) return;
    const correct = sessionQuestions.filter((q) => selectedAnswers[q.id] === q.correctIndex).length;
    const total = sessionQuestions.length;
    const accuracy = Math.round((correct / total) * 100);
    const dateKey = selectedDate === 'ALL' ? todayIso : selectedDate;
    const classKey = selectedClass;
    const rec: DailyAttemptRecord = {
      key: `${dateKey}::${classKey}`,
      dateKey,
      classKey,
      score: correct,
      total,
      accuracy,
      timeSpentSec: elapsedSeconds,
      completedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setHistory((prev) => {
      const filtered = prev.filter((item) => item.key !== rec.key);
      return [rec, ...filtered];
    });
    setPhase('summary');
  };

  const toggleBookmark = (qId: string) => {
    setBookmarks((prev) =>
      prev.includes(qId) ? prev.filter((id) => id !== qId) : [qId, ...prev]
    );
  };

  const handleUseLifeline = (q: McqQuestion) => {
    if (lifelinesLeft <= 0 || hiddenOptionsMap[q.id] || selectedAnswers[q.id] !== undefined) return;
    const wrongIndices = q.options
      .map((_, idx) => idx)
      .filter((idx) => idx !== q.correctIndex);
    const toHide = shuffleList(wrongIndices).slice(0, 2);
    setHiddenOptionsMap((prev) => ({ ...prev, [q.id]: toHide }));
    setLifelinesLeft((n) => Math.max(0, n - 1));
  };

  const getAttemptFor = (dateIso: string, classKey: string) => {
    return history.find((h) => h.dateKey === dateIso && h.classKey === classKey);
  };

  const handleShareScore = async () => {
    const correct = sessionQuestions.filter((q) => selectedAnswers[q.id] === q.correctIndex).length;
    const total = sessionQuestions.length;
    const acc = Math.round((correct / Math.max(1, total)) * 100);
    const dateText = selectedDate === 'ALL' ? todayIso : selectedDate;
    const text = `GYAN DHARA Daily Quiz (${selectedClass === 'ALL' ? 'All Classes' : selectedClass} · ${dateText})\nScore: ${correct}/${total} (${acc}%)\nTime: ${formatTimer(elapsedSeconds)}\nApna Daily Quiz khelein: ${window.location.origin}`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'GYAN DHARA Daily Quiz Result',
          text,
        });
        return;
      } catch {
        // user cancelled or share unavailable; fall back below
      }
    }

    const link = document.createElement('a');
    link.href = `https://wa.me/?text=${encodeURIComponent(text)}`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ============================================================================
  // PHASE 1: LOBBY & SETUP (Class Picker, All-Days Archive, Start Quiz Button)
  // ============================================================================
  if (phase === 'lobby') {
    const selectedDateMeta = formatDateLabel(selectedDate, isHi, todayIso);
    const todayCountForClass = questions.filter(
      (q) =>
        (selectedClass === 'ALL' || (q.examCategory || 'Class 10') === selectedClass) &&
        (q.quizDate || todayIso) === todayIso
    ).length;

    return (
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Hero Daily Quiz Banner */}
        <div className="bg-gradient-to-br from-[#28157A] via-[#3B21A8] to-[#4C2CE0] rounded-2xl p-5 sm:p-6 text-white shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-bold text-amber-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isHi ? 'रोज़ाना डेली क्विज़ · सभी कक्षाओं के लिए' : 'Daily Live Quiz · All Classes'}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                {isHi ? 'GYAN DHARA डेली क्विज़ स्टूडियो' : 'GYAN DHARA Daily Quiz Studio'}
              </h1>
              <p className="text-xs sm:text-sm text-indigo-100 max-w-2xl">
                {isHi
                  ? 'अपनी कक्षा और दिन चुनें, टाइमर व 50-50 लाइफलाइन के साथ अभ्यास करें, और हर दिन की तैयारी ट्रैक करें।'
                  : 'Pick your Class & Day, test yourself with live timer & 50-50 lifeline, and track your daily streak.'}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 shrink-0">
              <div className="bg-white/10 backdrop-blur rounded-xl px-3.5 py-2.5 text-center border border-white/15">
                <div className="flex items-center justify-center gap-1 text-amber-300 font-extrabold text-lg font-mono">
                  <Flame className="w-4 h-4" />
                  <span>{streakCount}</span>
                </div>
                <p className="text-[11px] text-indigo-100">{isHi ? 'दिन स्ट्रीक' : 'Day Streak'}</p>
              </div>
              <div className="bg-white/10 backdrop-blur rounded-xl px-3.5 py-2.5 text-center border border-white/15">
                <p className="text-lg font-extrabold font-mono text-white">{questions.length}</p>
                <p className="text-[11px] text-indigo-100">{isHi ? 'कुल MCQ' : 'Total MCQs'}</p>
              </div>
              <div className="bg-white/10 backdrop-blur rounded-xl px-3.5 py-2.5 text-center border border-white/15">
                <p className="text-lg font-extrabold font-mono text-emerald-300">{history.length}</p>
                <p className="text-[11px] text-indigo-100">{isHi ? 'पूर्ण क्विज़' : 'Played'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* 1. HAR CLASS KA OPTION (Class Selector) */}
        <div className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-3 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-[#3B21A8]" />
              {isHi ? '1. अपनी कक्षा / परीक्षा चुनें (Class Option)' : '1. Choose Your Class / Exam'}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setOnlyBookmarked((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  onlyBookmarked
                    ? 'bg-amber-100 border-amber-400 text-amber-900'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-indigo-300'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                {isHi ? `सेव प्रश्न (${bookmarks.length})` : `Saved (${bookmarks.length})`}
              </button>
              <button
                type="button"
                onClick={() => setQuizLang((l) => (l === 'hi' ? 'en' : 'hi'))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-50 text-[#28157A] border border-indigo-200 cursor-pointer"
              >
                <Languages className="w-3.5 h-3.5" />
                {isHi ? 'English' : 'हिन्दी'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedClass('ALL')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-2 ${
                selectedClass === 'ALL'
                  ? 'bg-[#28157A] text-white border-[#28157A] shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300'
              }`}
            >
              <span>{isHi ? 'सभी क्लास (All)' : 'All Classes'}</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
                  selectedClass === 'ALL' ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                }`}
              >
                {questions.length}
              </span>
            </button>

            {classOptions.map((cls) => {
              const count = questions.filter((q) => (q.examCategory || 'Class 10') === cls).length;
              const active = selectedClass === cls;
              return (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setSelectedClass(cls)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-2 ${
                    active
                      ? 'bg-[#28157A] text-white border-[#28157A] shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  <span>{cls}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
                      active ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. SAB DIN KA DAILY QUIZ ARCHIVE & CALENDAR */}
        <div className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#3B21A8]" />
                {isHi ? '2. सभी दिनों का डेली क्विज़ (दिनांक चुनें)' : '2. All-Days Daily Quiz Archive'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isHi
                  ? 'आज का क्विज़ खेलें या पिछले किसी भी दिन का क्विज़ चुनें।'
                  : 'Play Today’s Daily Quiz or pick any previous date.'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-600">
                {isHi ? 'तारीख:' : 'Pick Date:'}
              </label>
              <input
                type="date"
                value={selectedDate === 'ALL' ? todayIso : selectedDate}
                onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                className="px-3 py-1.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            {/* All Days Combined Card */}
            <button
              type="button"
              onClick={() => setSelectedDate('ALL')}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                selectedDate === 'ALL'
                  ? 'bg-indigo-50 border-[#3B21A8] ring-2 ring-indigo-200'
                  : 'bg-slate-50 border-slate-200 hover:border-indigo-300'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-extrabold text-[#28157A]">
                  {isHi ? 'सभी दिन (All)' : 'All Days'}
                </span>
                <Layers className="w-3.5 h-3.5 text-[#3B21A8]" />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                {classFiltered.length} {isHi ? 'कुल प्रश्न' : 'Questions'}
              </p>
            </button>

            {/* Each Day Card */}
            {availableDates.map((dIso) => {
              const info = formatDateLabel(dIso, isHi, todayIso);
              const countForDay = classFiltered.filter((q) => (q.quizDate || todayIso) === dIso).length;
              const attempt = getAttemptFor(dIso, selectedClass);
              const active = selectedDate === dIso;
              return (
                <button
                  key={dIso}
                  type="button"
                  onClick={() => setSelectedDate(dIso)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-indigo-50 border-[#3B21A8] ring-2 ring-indigo-200'
                      : 'bg-white border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-extrabold text-slate-900 truncate">
                      {dIso === todayIso ? (isHi ? 'आज (Today)' : 'Today') : dIso}
                    </span>
                    {attempt && (
                      <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold font-mono">
                        {attempt.score}/{attempt.total}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">{info.sub}</p>
                  <p className="text-[11px] font-bold text-[#3B21A8] mt-1">
                    {countForDay} {isHi ? 'प्रश्न' : 'MCQs'}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. EXTRA SETTINGS + BIG START QUIZ BUTTON */}
        <div className="bg-white rounded-2xl border border-indigo-200 p-5 shadow-xs space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                {isHi ? 'विषय चुनें (Subject)' : 'Subject Filter'}
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="ALL">{isHi ? 'सभी विषय (All Subjects)' : 'All Subjects'}</option>
                {availableSubjects.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                {isHi ? 'टाइमर मोड (Timer)' : 'Timer Mode'}
              </label>
              <select
                value={timerMode}
                onChange={(e) => setTimerMode(e.target.value as typeof timerMode)}
                className="w-full px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="per_question">{isHi ? '30 सेकंड / प्रश्न' : '30 sec / Question'}</option>
                <option value="full">{isHi ? 'फुल क्विज़ टाइमर' : 'Full Quiz Timer'}</option>
                <option value="practice">{isHi ? 'बिना टाइमर (Practice)' : 'No Timer (Practice)'}</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                {isHi ? 'क्विज़ मोड (Mode)' : 'Quiz Mode'}
              </label>
              <select
                value={quizStyle}
                onChange={(e) => setQuizStyle(e.target.value as typeof quizStyle)}
                className="w-full px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="instant">{isHi ? 'तुरंत सही उत्तर व व्याख्या' : 'Instant Answer & Explanation'}</option>
                <option value="exam">{isHi ? 'परीक्षा मोड (अंत में उत्तर)' : 'Exam Mode (Answers at End)'}</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={() => setShuffleOnStart((v) => !v)}
                className={`w-full px-3 py-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer ${
                  shuffleOnStart
                    ? 'bg-indigo-50 border-[#3B21A8] text-[#28157A]'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <Shuffle className="w-3.5 h-3.5" />
                {isHi
                  ? shuffleOnStart
                    ? 'प्रश्न क्रम: मिश्रित (ON)'
                    : 'प्रश्न क्रम: सामान्य'
                  : shuffleOnStart
                    ? 'Shuffle: ON'
                    : 'Shuffle: OFF'}
              </button>
            </div>
          </div>

          {/* Start Quiz CTA Bar */}
          <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-slate-500">
                {selectedClass === 'ALL' ? (isHi ? 'सभी क्लास' : 'All Classes') : selectedClass} · {selectedDateMeta.main}
              </p>
              <p className="text-base font-extrabold text-slate-900">
                {readyQuestions.length > 0
                  ? isHi
                    ? `${readyQuestions.length} MCQ प्रश्न खेलने के लिए तैयार हैं`
                    : `${readyQuestions.length} MCQ Questions Ready to Start`
                  : isHi
                    ? 'इस चयन में अभी कोई प्रश्न नहीं है'
                    : 'No questions found for this filter'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {selectedDate !== todayIso && todayCountForClass > 0 && (
                <button
                  type="button"
                  onClick={() => handleStartQuiz(todayIso, selectedClass)}
                  className="inline-flex items-center gap-1.5 px-4 py-3 text-xs font-bold text-[#28157A] bg-amber-300 hover:bg-amber-200 rounded-xl cursor-pointer"
                >
                  <Flame className="w-4 h-4" />
                  {isHi ? `आज का क्विज़ (${todayCountForClass})` : `Today's Quiz (${todayCountForClass})`}
                </button>
              )}
              <button
                type="button"
                disabled={readyQuestions.length === 0}
                onClick={() => handleStartQuiz()}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-extrabold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-95 rounded-xl shadow-md disabled:opacity-40 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                {isHi ? 'क्विज़ शुरू करें (Start Quiz)' : 'Start Quiz'}
              </button>
            </div>
          </div>
        </div>

        {/* Recent History Strip */}
        {history.length > 0 && (
          <div className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" />
              {isHi ? 'आपका हाल का डेली क्विज़ रिकॉर्ड' : 'Your Recent Daily Quiz Scores'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {history.slice(0, 6).map((h) => (
                <div
                  key={h.key}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {h.classKey === 'ALL' ? (isHi ? 'सभी क्लास' : 'All Classes') : h.classKey} · {h.dateKey}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {formatTimer(h.timeSpentSec)} · {h.completedAt}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-extrabold font-mono shrink-0">
                    {h.score}/{h.total} ({h.accuracy}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ============================================================================
  // PHASE 3: FINAL SCORECARD & SOLUTION REVIEW
  // ============================================================================
  if (phase === 'summary') {
    const correctCount = sessionQuestions.filter((q) => selectedAnswers[q.id] === q.correctIndex).length;
    const answeredCount = sessionQuestions.filter((q) => selectedAnswers[q.id] !== undefined).length;
    const wrongCount = Math.max(0, answeredCount - correctCount);
    const skippedCount = Math.max(0, sessionQuestions.length - answeredCount);
    const accuracy = Math.round((correctCount / Math.max(1, sessionQuestions.length)) * 100);

    const badge =
      accuracy >= 85
        ? { hi: 'शानदार टॉपर प्रदर्शन!', en: 'Outstanding Topper!', color: 'text-emerald-300' }
        : accuracy >= 60
          ? { hi: 'बहुत अच्छा प्रयास!', en: 'Great Job!', color: 'text-amber-300' }
          : { hi: 'अभ्यास जारी रखें!', en: 'Keep Practicing!', color: 'text-indigo-200' };

    return (
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="bg-gradient-to-br from-[#28157A] to-[#4C2CE0] rounded-2xl p-6 text-white space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className={`text-xs font-extrabold uppercase tracking-wider ${badge.color}`}>
                {isHi ? badge.hi : badge.en}
              </p>
              <h1 className="text-2xl font-extrabold mt-0.5">
                {isHi ? 'डेली क्विज़ परिणाम (Scorecard)' : 'Daily Quiz Scorecard'}
              </h1>
              <p className="text-xs text-indigo-100 mt-0.5">
                {selectedClass === 'ALL' ? (isHi ? 'सभी क्लास' : 'All Classes') : selectedClass} ·{' '}
                {selectedDate === 'ALL' ? (isHi ? 'सभी दिन' : 'All Days') : selectedDate}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleShareScore}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                {isHi ? 'WhatsApp पर शेयर करें' : 'Share on WhatsApp'}
              </button>
              <button
                type="button"
                onClick={() => handleStartQuiz()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-white/15 hover:bg-white/25 rounded-xl cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                {isHi ? 'फिर से खेलें' : 'Play Again'}
              </button>
              <button
                type="button"
                onClick={() => setPhase('lobby')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl cursor-pointer"
              >
                {isHi ? 'क्लास / दिन बदलें' : 'Change Class / Day'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2">
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <p className="text-xl font-extrabold font-mono">{correctCount}/{sessionQuestions.length}</p>
              <p className="text-[11px] text-indigo-100">{isHi ? 'सही स्कोर' : 'Score'}</p>
            </div>
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <p className="text-xl font-extrabold font-mono text-emerald-300">{accuracy}%</p>
              <p className="text-[11px] text-indigo-100">{isHi ? 'सटीकता' : 'Accuracy'}</p>
            </div>
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <p className="text-xl font-extrabold font-mono text-rose-300">{wrongCount}</p>
              <p className="text-[11px] text-indigo-100">{isHi ? 'गलत' : 'Wrong'}</p>
            </div>
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <p className="text-xl font-extrabold font-mono text-amber-200">{skippedCount}</p>
              <p className="text-[11px] text-indigo-100">{isHi ? 'छोड़े गए' : 'Skipped'}</p>
            </div>
            <div className="bg-white/10 rounded-xl p-3 text-center col-span-2 sm:col-span-1">
              <p className="text-xl font-extrabold font-mono">{formatTimer(elapsedSeconds)}</p>
              <p className="text-[11px] text-indigo-100">{isHi ? 'समय' : 'Time'}</p>
            </div>
          </div>
        </div>

        {/* Full Answer Key & Explanations */}
        <div className="bg-white rounded-2xl border border-indigo-100 divide-y divide-slate-100">
          <div className="p-4 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Award className="w-4 h-4 text-[#3B21A8]" />
              {isHi ? 'सभी प्रश्नों का हल और व्याख्या (Answer Review)' : 'Full Solution & Answer Review'}
            </h2>
            <button
              type="button"
              onClick={() => setQuizLang((l) => (l === 'hi' ? 'en' : 'hi'))}
              className="px-2.5 py-1 text-xs font-bold bg-indigo-50 text-[#28157A] rounded-lg cursor-pointer"
            >
              {isHi ? 'English' : 'हिन्दी'}
            </button>
          </div>
          {sessionQuestions.map((item, idx) => {
            const pick = selectedAnswers[item.id];
            const isRight = pick === item.correctIndex;
            const correctOpt = item.options[item.correctIndex];
            return (
              <div key={item.id} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900">
                    Q{idx + 1}. {isHi ? item.questionHi : item.questionEn}
                  </p>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(item.id)}
                    className={`p-1.5 rounded-lg cursor-pointer shrink-0 ${
                      bookmarks.includes(item.id) ? 'text-amber-500 bg-amber-50' : 'text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    <Bookmark className="w-4 h-4 fill-current" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span
                    className={`px-2.5 py-1 rounded-lg font-bold ${
                      pick === undefined
                        ? 'bg-slate-100 text-slate-600'
                        : isRight
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {pick === undefined
                      ? isHi
                        ? 'उत्तर नहीं दिया'
                        : 'Skipped'
                      : `${isHi ? 'आपका उत्तर' : 'Your Answer'}: (${String.fromCharCode(65 + pick)}) ${
                          isHi ? item.options[pick]?.hi : item.options[pick]?.en
                        }`}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold">
                    {isHi ? 'सही उत्तर' : 'Correct'}: ({String.fromCharCode(65 + item.correctIndex)}){' '}
                    {isHi ? correctOpt?.hi : correctOpt?.en}
                  </span>
                </div>
                <p className="text-xs text-slate-600 bg-indigo-50/50 rounded-xl p-2.5">
                  <span className="font-bold text-[#28157A]">{isHi ? 'व्याख्या: ' : 'Explanation: '}</span>
                  {isHi ? item.explanationHi : item.explanationEn}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ============================================================================
  // PHASE 2: ACTIVE LIVE QUIZ PLAYER
  // ============================================================================
  const safeIdx = Math.min(currentIdx, Math.max(0, sessionQuestions.length - 1));
  const q = sessionQuestions[safeIdx];
  if (!q) return null;

  const picked = selectedAnswers[q.id];
  const isAnswered = picked !== undefined;
  const showInstantFeedback = quizStyle === 'instant' && isAnswered;
  const hiddenOpts = hiddenOptionsMap[q.id] || [];
  const correctCountSoFar = sessionQuestions.filter((item) => selectedAnswers[item.id] === item.correctIndex).length;
  const isBookmarked = bookmarks.includes(q.id);
  const progressPercent = Math.round(((safeIdx + 1) / sessionQuestions.length) * 100);

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Top Active Control Strip */}
      <div className="bg-white rounded-2xl border border-indigo-100 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-2 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPhase('lobby')}
            className="px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
          >
            ← {isHi ? 'लॉबी' : 'Lobby'}
          </button>
          <span className="text-xs font-extrabold text-[#28157A] px-2.5 py-1 bg-indigo-50 rounded-lg">
            {q.examCategory || (selectedClass === 'ALL' ? 'Daily Quiz' : selectedClass)}
          </span>
          <span className="text-xs font-bold text-slate-500 hidden sm:inline">
            {q.quizDate || todayIso}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setQuizLang((l) => (l === 'hi' ? 'en' : 'hi'))}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold bg-indigo-50 text-[#28157A] rounded-xl cursor-pointer"
          >
            <Languages className="w-3.5 h-3.5" />
            {isHi ? 'EN' : 'हिन्दी'}
          </button>

          {timerMode !== 'practice' && (
            <>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold bg-slate-100 text-slate-700 rounded-xl cursor-pointer"
              >
                {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                {paused ? (isHi ? 'चलाएं' : 'Resume') : (isHi ? 'रोकें' : 'Pause')}
              </button>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold font-mono tabular-nums ${
                  secondsLeft <= 10 ? 'bg-rose-100 text-rose-700' : 'bg-amber-50 text-amber-800'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                {formatTimer(secondsLeft)}
              </span>
            </>
          )}

          <button
            type="button"
            onClick={finishQuiz}
            className="px-3.5 py-1.5 text-xs font-extrabold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl cursor-pointer"
          >
            {isHi ? 'क्विज़ सबमिट करें' : 'Finish Quiz'}
          </button>
        </div>
      </div>

      {/* Main Question Card */}
      <div className="bg-white rounded-2xl border border-indigo-100 shadow-xs p-5 sm:p-6 space-y-4">
        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-extrabold font-mono text-slate-900">
              Q. {safeIdx + 1} / {sessionQuestions.length} · {q.subject}
              {q.difficulty ? ` · ${q.difficulty}` : ''}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={lifelinesLeft <= 0 || Boolean(hiddenOptionsMap[q.id]) || isAnswered}
                onClick={() => handleUseLifeline(q)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-purple-50 text-purple-800 border border-purple-200 disabled:opacity-40 cursor-pointer"
              >
                <Wand2 className="w-3 h-3" />
                50-50 ({lifelinesLeft})
              </button>
              <button
                type="button"
                onClick={() => toggleBookmark(q.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                  isBookmarked
                    ? 'bg-amber-100 border-amber-300 text-amber-900'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                <Bookmark className="w-3 h-3 fill-current" />
                {isBookmarked ? (isHi ? 'सेव्ड' : 'Saved') : (isHi ? 'सेव' : 'Save')}
              </button>
            </div>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#28157A] to-[#4C2CE0] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug pt-1">
          {isHi ? q.questionHi : q.questionEn}
        </h2>

        <div className="space-y-2.5">
          {q.options.map((opt, idx) => {
            const isHidden = hiddenOpts.includes(idx);
            const isCorrect = idx === q.correctIndex;
            const isUserPick = picked === idx;

            let cardStyle = 'bg-white border-slate-200 text-slate-800 hover:border-indigo-300';
            if (isHidden) {
              cardStyle = 'bg-slate-50 border-slate-100 text-slate-300 line-through opacity-45';
            } else if (showInstantFeedback) {
              if (isCorrect) {
                cardStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
              } else if (isUserPick && !isCorrect) {
                cardStyle = 'bg-rose-50 border-rose-400 text-rose-900';
              }
            } else if (isUserPick) {
              cardStyle = 'bg-indigo-50 border-[#3B21A8] text-[#28157A] font-bold';
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={isHidden || (quizStyle === 'instant' && isAnswered)}
                onClick={() => setSelectedAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:cursor-default ${cardStyle}`}
              >
                <span>
                  <span className="font-mono font-bold mr-2">({String.fromCharCode(65 + idx)})</span>
                  {isHi ? opt.hi : opt.en}
                </span>
                {showInstantFeedback && isCorrect && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                )}
                {showInstantFeedback && isUserPick && !isCorrect && (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {showInstantFeedback && (
          <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200 text-xs text-slate-700 leading-relaxed">
            <span className="font-bold text-[#28157A]">
              {picked === q.correctIndex
                ? isHi
                  ? 'सही उत्तर · '
                  : 'Correct · '
                : isHi
                  ? 'व्याख्या · '
                  : 'Explanation · '}
            </span>
            {isHi ? q.explanationHi : q.explanationEn}
          </div>
        )}

        {/* Bottom Prev / Next Bar */}
        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            disabled={safeIdx === 0}
            onClick={() => {
              setCurrentIdx((i) => Math.max(0, i - 1));
              if (timerMode === 'per_question') setSecondsLeft(30);
            }}
            className="py-3 text-sm font-bold text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 disabled:opacity-40 cursor-pointer"
          >
            {isHi ? 'पिछला प्रश्न' : 'Previous'}
          </button>
          <button
            type="button"
            onClick={() => {
              if (safeIdx < sessionQuestions.length - 1) {
                setCurrentIdx((i) => i + 1);
                if (timerMode === 'per_question') setSecondsLeft(30);
              } else {
                finishQuiz();
              }
            }}
            className="py-3 text-sm font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl hover:opacity-95 cursor-pointer"
          >
            {safeIdx < sessionQuestions.length - 1
              ? isHi
                ? 'अगला प्रश्न →'
                : 'Next →'
              : isHi
                ? 'परिणाम देखें'
                : 'View Result'}
          </button>
        </div>
      </div>

      {/* Question Number Palette */}
      <div className="bg-white rounded-2xl border border-indigo-100 p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-700">
            {isHi ? 'प्रश्न पैलेट (सीधे किसी प्रश्न पर जाएं)' : 'Question Palette'}
          </span>
          {quizStyle === 'instant' && (
            <span className="font-mono font-bold text-[#3B21A8]">
              {isHi ? 'लाइव स्कोर' : 'Live Score'}: {correctCountSoFar}/{sessionQuestions.length}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {sessionQuestions.map((item, i) => {
            const ans = selectedAnswers[item.id];
            const isCurr = i === safeIdx;
            let cls = 'bg-slate-100 text-slate-700 border-slate-200';
            if (ans !== undefined) {
              if (quizStyle === 'instant') {
                cls =
                  ans === item.correctIndex
                    ? 'bg-emerald-500 text-white border-emerald-600'
                    : 'bg-rose-500 text-white border-rose-600';
              } else {
                cls = 'bg-[#3B21A8] text-white border-[#28157A]';
              }
            }
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setCurrentIdx(i);
                  if (timerMode === 'per_question') setSecondsLeft(30);
                }}
                className={`w-8 h-8 rounded-lg text-xs font-mono font-bold border cursor-pointer ${cls} ${
                  isCurr ? 'ring-2 ring-amber-400 ring-offset-1' : ''
                }`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
