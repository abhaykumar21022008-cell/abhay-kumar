import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  Eye,
  Search,
  Share2,
  Trophy,
  X,
} from 'lucide-react';
import { OfflineResultViewerModal } from '../components/OfflineResultModals';
import { TopperPosterSlider } from '../components/TopperPosterSlider';
import { TEST_QUESTIONS } from '../data/academyData';
import {
  ExamResult,
  LanguageMode,
  OfflineExamResult,
  PageRoute,
  StudentProfile,
  TopperPosterSlide,
} from '../types/academy';
import { calculateBoardResultSummary } from '../utils/boardResultCalc';
import { buildCategoryResultShareUrl, shareOrCopyResultLink } from '../utils/resultShare';

interface ResultPageProps {
  lang: LanguageMode;
  profile: StudentProfile;
  results: ExamResult[];
  offlineResults: OfflineExamResult[];
  topperPosters: TopperPosterSlide[];
  categories: string[];
  initialCategory?: string;
  onAddOfflineResult: (result: OfflineExamResult) => void;
  onNavigate: (route: PageRoute) => void;
}

export const ResultPage: React.FC<ResultPageProps> = ({
  lang,
  results,
  offlineResults,
  topperPosters,
  initialCategory,
}) => {
  const isHi = lang === 'hi';
  const [resultTab, setResultTab] = useState<'offline' | 'online'>('offline');
  const [selectedCat, setSelectedCat] = useState<string>(initialCategory || 'Class 10');
  const [shareToast, setShareToast] = useState('');

  useEffect(() => {
    if (initialCategory) {
      setSelectedCat(initialCategory);
      setResultTab('offline');
    }
  }, [initialCategory]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState(results[0]?.id || '');
  const [showSolution, setShowSolution] = useState(false);

  const [viewerState, setViewerState] = useState<{
    result: OfflineExamResult;
    tab: 'marksheet' | 'anspaper' | 'photo' | 'pdf';
  } | null>(null);

  const active = results.find((r) => r.id === selectedId) || results[0];
  const pct = active ? Math.min(100, Math.round((active.score / active.totalMarks) * 100)) : 0;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  const resultCategoryTabs = Array.from(
    new Set([
      'Class 10',
      'Class 12',
      'Class 9',
      'BPSC',
      'UPSC',
      'SSC',
      ...offlineResults.map((r) => r.examCategory).filter(Boolean),
    ])
  );

  const q = searchQuery.trim().toLowerCase();
  const filteredOffline = offlineResults.filter((item) => {
    const matchesCat = selectedCat === 'All' || item.examCategory === selectedCat;
    if (!matchesCat) return false;
    if (!q) return true;
    return (
      (item.studentName ?? '').toLowerCase().includes(q) ||
      (item.fatherName ?? '').toLowerCase().includes(q) ||
      (item.rollNumber ?? '').toLowerCase().includes(q) ||
      item.titleHi.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Top Switcher: Offline Exam Results vs Online Test Results */}
      <div className="bg-white rounded-2xl border border-indigo-100 p-2 flex flex-wrap items-center justify-between gap-2 shadow-xs">
        <div className="inline-flex p-1 bg-slate-100 rounded-xl gap-1">
          <button
            type="button"
            onClick={() => setResultTab('offline')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              resultTab === 'offline'
                ? 'bg-gradient-to-r from-[#28157A] to-[#4C2CE0] text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Award className="w-4 h-4" />
            {isHi ? 'ऑफलाइन परीक्षा रिजल्ट (PDF/Photo)' : 'Offline Exam Results'}
          </button>
          <button
            type="button"
            onClick={() => setResultTab('online')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              resultTab === 'online'
                ? 'bg-gradient-to-r from-[#28157A] to-[#4C2CE0] text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Trophy className="w-4 h-4" />
            {isHi ? 'ऑनलाइन टेस्ट रिजल्ट' : 'Online Test Results'}
          </button>
        </div>

        {resultTab === 'offline' && (
          <button
            type="button"
            onClick={async () => {
              const url = buildCategoryResultShareUrl(selectedCat);
              const label =
                selectedCat === 'All'
                  ? isHi
                    ? 'सभी Result'
                    : 'All Results'
                  : `${selectedCat} Result`;
              const outcome = await shareOrCopyResultLink({
                title: `GYAN DHARA — ${label}`,
                text: `GYAN DHARA ${label} देखें — एक क्लिक में खोलें:`,
                url,
              });
              if (outcome !== 'failed') {
                setShareToast(
                  isHi
                    ? `${label} का शेयर लिंक कॉपी हो गया — एक क्लिक में खुलेगा!`
                    : `${label} share link copied!`
                );
                setTimeout(() => setShareToast(''), 4000);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl shadow-xs hover:opacity-95 whitespace-nowrap cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            {isHi ? 'रिजल्ट शेयर करें' : 'Share Result'}
          </button>
        )}
      </div>

      {shareToast && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{shareToast}</span>
        </div>
      )}

      {resultTab === 'offline' ? (
        <div className="bg-white rounded-2xl border border-indigo-100 shadow-xs p-4 sm:p-5 space-y-4">
          {/* 6 Class / Exam Result Category Options */}
          <div className="flex flex-wrap gap-2">
            {resultCategoryTabs.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                  selectedCat === cat
                    ? 'bg-gradient-to-r from-[#28157A] to-[#4C2CE0] text-white border-transparent shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-indigo-100 hover:border-[#3B21A8]'
                }`}
              >
                {cat} Result
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSelectedCat('All')}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                selectedCat === 'All'
                  ? 'bg-gradient-to-r from-[#28157A] to-[#4C2CE0] text-white border-transparent shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-indigo-100 hover:border-[#3B21A8]'
              }`}
            >
              {isHi ? 'सभी Result' : 'All Results'}
            </button>
          </div>

          {/* 3 Topper Posters Carousel (16:9 YouTube Thumbnail Size · Auto 2.5s) */}
          <TopperPosterSlider posters={topperPosters} />

          {/* Student Name Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isHi
                  ? 'छात्र या पिता का नाम सर्च करें...'
                  : 'Search by Student or Father Name...'
              }
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-slate-50 border border-indigo-200 rounded-xl focus:outline-none focus:border-[#3B21A8] focus:bg-white transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {filteredOffline.length === 0 ? (
            <div className="p-8 text-center rounded-xl bg-slate-50 border border-dashed border-slate-200 space-y-3">
              <p className="text-sm font-bold text-slate-800">
                {searchQuery
                  ? isHi
                    ? `"${searchQuery}" नाम से कोई रिजल्ट नहीं मिला।`
                    : `No student result found matching "${searchQuery}".`
                  : isHi
                    ? 'अभी कोई ऑफलाइन रिजल्ट उपलब्ध नहीं है।'
                    : 'No offline exam results available yet.'}
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-indigo-100 overflow-hidden">
              <div className="grid grid-cols-12 gap-2 px-3 sm:px-4 py-2.5 bg-gradient-to-r from-[#28157A] to-[#4C2CE0] text-white text-xs font-bold">
                <div className="col-span-5">{isHi ? 'छात्र का नाम' : 'Student Name'}</div>
                <div className="col-span-4">{isHi ? 'पिता का नाम' : "Father's Name"}</div>
                <div className="col-span-3 text-right">{isHi ? 'कुल अंक' : 'Total Marks'}</div>
              </div>
              <div className="divide-y divide-slate-100 bg-white">
                {filteredOffline.map((res) => {
                  const hasMarks = Boolean(res.subjectMarks && res.subjectMarks.length > 0);
                  const summary = hasMarks
                    ? calculateBoardResultSummary(res.subjectMarks, res.division)
                    : null;
                  const defaultTab = hasMarks ? 'marksheet' : res.photoUrl ? 'photo' : 'pdf';

                  return (
                    <button
                      key={res.id}
                      type="button"
                      onClick={() => setViewerState({ result: res, tab: defaultTab })}
                      className="w-full grid grid-cols-12 gap-2 items-center px-3 sm:px-4 py-3 text-left hover:bg-indigo-50/60 transition-colors cursor-pointer"
                    >
                      <div className="col-span-5 text-xs sm:text-sm font-bold text-[#28157A] truncate">
                        {res.studentName || (isHi ? res.titleHi : res.titleEn)}
                      </div>
                      <div className="col-span-4 text-xs sm:text-sm text-slate-700 truncate">
                        {res.fatherName || '—'}
                      </div>
                      <div className="col-span-3 text-right text-xs sm:text-sm font-mono font-extrabold text-slate-900 tabular-nums">
                        {summary ? `${summary.totalObtained}/${summary.totalMax}` : '—'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Online Test Result Selector */}
          <div className="flex flex-wrap gap-2">
            {results.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedId(r.id)}
                className={`px-3.5 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                  r.id === active?.id
                    ? 'bg-gradient-to-r from-[#28157A] to-[#4C2CE0] text-white border-transparent'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {r.testTitle}
              </button>
            ))}
          </div>

          {active && (
            <div className="bg-white rounded-2xl border border-indigo-100 shadow-xs p-6 space-y-6">
              {/* Trophy Header matching screenshot */}
              <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
                <div className="w-14 h-14 rounded-2xl bg-amber-100 flex items-center justify-center shrink-0">
                  <Trophy className="w-8 h-8 text-amber-500" />
                </div>
                <div>
                  <h1 className="text-lg font-extrabold text-slate-900">Test Result</h1>
                  <p className="text-sm font-bold text-[#3B21A8]">{active.testTitle}</p>
                  <p className="text-xs text-slate-500">
                    Date : {active.date} · Rank #{active.rank}
                  </p>
                </div>
              </div>

              {/* Circular Donut Ring */}
              <div className="flex justify-center py-2">
                <div className="relative w-36 h-36 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
                    <circle cx="64" cy="64" r={radius} stroke="#E2E8F0" strokeWidth="12" fill="none" />
                    <circle
                      cx="64"
                      cy="64"
                      r={radius}
                      stroke="#16A34A"
                      strokeWidth="12"
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray={circumference}
                      strokeDashoffset={offset}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-3xl font-extrabold font-mono tabular-nums text-slate-900">
                      {pct}%
                    </span>
                    <span className="text-xs font-mono font-semibold text-slate-500 tabular-nums">
                      ({active.score} / {active.totalMarks})
                    </span>
                  </div>
                </div>
              </div>

              {/* Clean Metric Rows */}
              <div className="bg-slate-50 rounded-2xl border border-slate-200 divide-y divide-slate-200 text-sm">
                <div className="px-4 py-3 flex justify-between">
                  <span className="text-slate-600 font-medium">Total Questions</span>
                  <span className="font-mono font-bold tabular-nums text-slate-900">
                    {active.correctCount + active.wrongCount + active.skippedCount}
                  </span>
                </div>
                <div className="px-4 py-3 flex justify-between">
                  <span className="text-slate-600 font-medium">Attempted</span>
                  <span className="font-mono font-bold tabular-nums text-slate-900">
                    {active.correctCount + active.wrongCount}
                  </span>
                </div>
                <div className="px-4 py-3 flex justify-between">
                  <span className="text-slate-600 font-medium">Correct</span>
                  <span className="font-mono font-bold tabular-nums text-emerald-600">
                    {active.correctCount}
                  </span>
                </div>
                <div className="px-4 py-3 flex justify-between">
                  <span className="text-slate-600 font-medium">Wrong</span>
                  <span className="font-mono font-bold tabular-nums text-rose-600">
                    {active.wrongCount}
                  </span>
                </div>
              </div>

              {/* Bottom 2 Action Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowSolution(true)}
                  className="py-3 px-4 text-xs sm:text-sm font-bold text-slate-800 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  View Solution
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="py-3 px-4 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl hover:opacity-95 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Download Marksheet
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {showSolution && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[85vh] overflow-y-auto p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <h2 className="text-base font-bold text-slate-900">Answer Key & Solutions</h2>
              <button
                type="button"
                onClick={() => setShowSolution(false)}
                className="p-2 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="divide-y divide-slate-200">
              {TEST_QUESTIONS.map((q, idx) => (
                <div key={q.id} className="py-4 space-y-1.5">
                  <p className="text-sm font-bold text-slate-900">
                    Q{idx + 1}. {isHi ? q.questionHi : q.questionEn}
                  </p>
                  <p className="text-xs font-bold text-emerald-700">
                    Correct Answer: {isHi ? q.options[q.correctIndex].hi : q.options[q.correctIndex].en}
                  </p>
                  <p className="text-xs text-slate-600">
                    {isHi ? q.explanationHi : q.explanationEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {viewerState && (
        <OfflineResultViewerModal
          lang={lang}
          result={viewerState.result}
          initialTab={viewerState.tab}
          onClose={() => setViewerState(null)}
        />
      )}
    </div>
  );
};
