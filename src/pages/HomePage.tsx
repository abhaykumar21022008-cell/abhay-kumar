import React, { useEffect, useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  CreditCard,
  FileText,
  GraduationCap,
  HelpCircle,
  LayoutGrid,
  Megaphone,
  Play,
  PlayCircle,
  Radio,
  Search,
  Share2,
  Users,
  X,
} from 'lucide-react';
import { OfflineResultViewerModal } from '../components/OfflineResultModals';
import { TopperPosterSlider } from '../components/TopperPosterSlider';
import { ASSETS } from '../data/academyData';
import {
  AppConfig,
  Course,
  HeroCourseSlide,
  LanguageMode,
  LiveSession,
  NoticeItem,
  OfflineExamResult,
  PageRoute,
  RecordedClass,
  TopperPosterSlide,
} from '../types/academy';
import { calculateBoardResultSummary } from '../utils/boardResultCalc';
import { buildCategoryResultShareUrl, shareOrCopyResultLink } from '../utils/resultShare';

interface HomePageProps {
  lang: LanguageMode;
  setLang: (lang: LanguageMode) => void;
  appConfig: AppConfig;
  heroSlides: HeroCourseSlide[];
  topperPosters: TopperPosterSlide[];
  courses: Course[];
  classes: RecordedClass[];
  liveSessions: LiveSession[];
  notices: NoticeItem[];
  offlineResults: OfflineExamResult[];
  onAddOfflineResult: (result: OfflineExamResult) => void;
  onNavigate: (route: PageRoute) => void;
  onSelectCourseToBuy: (courseId: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  lang,
  appConfig,
  heroSlides,
  topperPosters,
  classes,
  liveSessions,
  notices,
  offlineResults,
  onNavigate,
  onSelectCourseToBuy,
}) => {
  const isHi = lang === 'hi';
  const [moreOpen, setMoreOpen] = useState(false);
  const [selectedResultCategory, setSelectedResultCategory] = useState<string>('Class 10');
  const [offResultQuery, setOffResultQuery] = useState('');
  const [shareToast, setShareToast] = useState('');
  const [viewerState, setViewerState] = useState<{
    result: OfflineExamResult;
    tab: 'marksheet' | 'anspaper' | 'photo' | 'pdf';
  } | null>(null);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const homeTopBannerMode = appConfig.homeTopBannerMode ?? 'course';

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

  const slidesCount = heroSlides.length;

  useEffect(() => {
    if (activeSlideIdx >= slidesCount && slidesCount > 0) {
      setActiveSlideIdx(0);
    }
  }, [activeSlideIdx, slidesCount]);

  useEffect(() => {
    if (slidesCount <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % slidesCount);
    }, 2500);
    return () => window.clearInterval(timer);
  }, [slidesCount]);

  const photoMaskStyle: React.CSSProperties = {
    WebkitMaskImage:
      'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.85) 14%, black 24%, black 88%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)',
    WebkitMaskComposite: 'source-in',
    maskImage:
      'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.85) 14%, black 24%, black 88%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)',
    maskComposite: 'intersect',
  };

  const quickTiles: {
    route?: PageRoute;
    action?: () => void;
    hi: string;
    en: string;
    icon: React.ComponentType<{ className?: string }>;
    tileBg: string;
    iconColor: string;
  }[] = [
    {
      route: 'classes',
      hi: 'Online\nClasses',
      en: 'Online\nClasses',
      icon: PlayCircle,
      tileBg: 'bg-sky-100',
      iconColor: 'text-sky-600',
    },
    {
      route: 'courses',
      hi: 'Courses',
      en: 'Courses',
      icon: BookOpen,
      tileBg: 'bg-orange-100',
      iconColor: 'text-orange-600',
    },
    {
      route: 'notes',
      hi: 'Notes &\nPDF',
      en: 'Notes &\nPDF',
      icon: FileText,
      tileBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
    },
    {
      route: 'live',
      hi: 'Live\nClasses',
      en: 'Live\nClasses',
      icon: Radio,
      tileBg: 'bg-rose-100',
      iconColor: 'text-rose-600',
    },
    {
      route: 'test',
      hi: 'Online\nTest',
      en: 'Online\nTest',
      icon: ClipboardCheck,
      tileBg: 'bg-violet-100',
      iconColor: 'text-violet-600',
    },
    {
      route: 'quiz',
      hi: 'Quiz',
      en: 'Quiz',
      icon: GraduationCap,
      tileBg: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
    },
    {
      route: 'result',
      hi: 'Result',
      en: 'Result',
      icon: Award,
      tileBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
    },
    {
      action: () => setMoreOpen(true),
      hi: 'More',
      en: 'More',
      icon: LayoutGrid,
      tileBg: 'bg-indigo-100',
      iconColor: 'text-indigo-700',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Mutually Exclusive Top Banner: Either Course Hero Slider OR 3-Topper Result Poster Slider */}
      {homeTopBannerMode === 'result' ? (
        <section
          aria-label="Topper Result Banner Carousel"
          className="bg-white rounded-2xl border border-indigo-200 shadow-sm p-3.5 sm:p-5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <h1 className="text-sm sm:text-base font-extrabold text-slate-900">
                  {isHi ? 'टॉपर परीक्षा परिणाम बैनर' : 'Topper Exam Results Banner'}
                </h1>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('result')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl shadow-xs hover:opacity-95 cursor-pointer whitespace-nowrap"
            >
              {isHi ? 'पूरा रिजल्ट देखें →' : 'View Full Result →'}
            </button>
          </div>
          <TopperPosterSlider
            posters={topperPosters}
            onPosterClick={() => onNavigate('result')}
          />
        </section>
      ) : (
        <section
          aria-label="Featured Courses Carousel"
          className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#1E1470] via-[#2F219E] to-[#4C2CE0] text-white shadow-lg group"
        >
        <div
          className="flex transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${activeSlideIdx * 100}%)` }}
        >
          {heroSlides.map((slide) => (
            <div
              key={slide.id}
              className="w-full shrink-0 grid grid-cols-12 items-stretch md:items-center min-h-[168px] sm:min-h-[220px] md:min-h-[270px]"
            >
              <div className="col-span-7 p-3.5 pb-8 sm:p-6 sm:pb-9 md:p-8 md:pb-10 space-y-1.5 sm:space-y-3 relative z-10 flex flex-col justify-center">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="text-[10px] sm:text-xs font-extrabold text-amber-300 tracking-wide">
                    {appConfig.brandName}
                  </span>
                  <span className="px-2 py-0.5 text-[10px] sm:text-[11px] font-bold bg-white/15 border border-white/20 rounded-md sm:rounded-lg text-amber-200 truncate max-w-[130px] sm:max-w-none">
                    {isHi ? slide.badgeHi : slide.badgeEn}
                  </span>
                </div>

                <h1 className="text-sm sm:text-xl md:text-2xl lg:text-3xl font-bold leading-snug line-clamp-2">
                  {isHi ? slide.titleHi : slide.titleEn}
                </h1>

                <p className="text-[11px] sm:text-sm md:text-base text-indigo-100 leading-snug sm:leading-relaxed max-w-xl line-clamp-2">
                  {isHi ? slide.subtitleHi : slide.subtitleEn}
                </p>

                <div className="pt-1 sm:pt-2 flex flex-wrap items-center gap-2 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (slide.targetCourseId) {
                        onSelectCourseToBuy(slide.targetCourseId);
                      }
                      onNavigate(slide.targetRoute || 'courses');
                    }}
                    className="px-3.5 py-1.5 sm:px-6 sm:py-2.5 text-[11px] sm:text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg sm:rounded-xl shadow transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {isHi ? slide.ctaLabelHi : slide.ctaLabelEn}
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('dashboard')}
                    className="hidden sm:inline-flex px-5 py-2.5 text-sm font-semibold text-white bg-white/15 hover:bg-white/25 border border-white/25 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Student Dashboard
                  </button>
                </div>
              </div>

              <div className="col-span-5 h-full min-h-[168px] sm:min-h-[220px] md:h-72 relative flex items-center justify-center overflow-hidden">
                <img
                  src={slide.imageUrl || ASSETS.studentAvatar}
                  alt={slide.titleEn}
                  referrerPolicy="no-referrer"
                  style={photoMaskStyle}
                  className="w-full h-full object-cover object-top select-none"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Left / Right Controls */}
        {slidesCount > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setActiveSlideIdx((prev) => (prev - 1 + slidesCount) % slidesCount)
              }
              aria-label="Previous course slide"
              className="hidden sm:flex absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-950/35 hover:bg-slate-950/65 text-white items-center justify-center backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer z-20"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveSlideIdx((prev) => (prev + 1) % slidesCount)}
              aria-label="Next course slide"
              className="hidden sm:flex absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-950/35 hover:bg-slate-950/65 text-white items-center justify-center backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer z-20"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Clean Bottom Indicator Dots */}
            <div className="absolute bottom-2.5 left-3.5 sm:bottom-3 sm:left-6 md:left-8 flex items-center gap-1.5 sm:gap-2 z-20">
              {heroSlides.map((slide, idx) => {
                const isActive = idx === activeSlideIdx;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveSlideIdx(idx)}
                    aria-label={`Go to slide ${idx + 1}: ${slide.titleEn}`}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'w-7 bg-amber-400 shadow-xs'
                        : 'w-2 bg-white/40 hover:bg-white/75'
                    }`}
                  />
                );
              })}
            </div>
          </>
        )}
        </section>
      )}

      {/* 8-Tile Quick Feature Grid (4x2 mobile, 8-col or 4x2 desktop) */}
      <section aria-label="Quick features" className="grid grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
        {quickTiles.map((tile, idx) => {
          const Icon = tile.icon;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => (tile.route ? onNavigate(tile.route) : tile.action?.())}
              className="bg-white rounded-2xl p-3 sm:p-4 border border-indigo-100/80 shadow-xs hover:shadow-md hover:border-indigo-300 transition-all flex flex-col items-center justify-center text-center gap-2 min-h-[96px] cursor-pointer"
            >
              <div className={`w-11 h-11 rounded-xl ${tile.tileBg} flex items-center justify-center`}>
                <Icon className={`w-5 h-5 ${tile.iconColor}`} />
              </div>
              <span className="text-[11px] sm:text-xs font-semibold text-slate-800 whitespace-pre-line leading-tight">
                {isHi ? tile.hi : tile.en}
              </span>
            </button>
          );
        })}
      </section>

      {/* Offline Exam Result Section (View & Upload PDF / Photo) */}
      <section
        aria-label="Offline Exam Results"
        className="bg-white rounded-2xl border border-indigo-100/80 shadow-xs p-4 sm:p-5 space-y-3.5"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900">
              {isHi ? 'ऑफलाइन परीक्षा रिजल्ट' : 'Offline Exam Results'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                const url = buildCategoryResultShareUrl(selectedResultCategory);
                const label =
                  selectedResultCategory === 'All'
                    ? isHi
                      ? 'सभी Result'
                      : 'All Results'
                    : `${selectedResultCategory} Result`;
                const outcome = await shareOrCopyResultLink({
                  title: `GYAN DHARA — ${label}`,
                  text: `GYAN DHARA ${label} देखें — नीचे लिंक पर क्लिक करें:`,
                  url,
                });
                if (outcome !== 'failed') {
                  setShareToast(
                    isHi
                      ? `${label} का शेयर लिंक कॉपी हो गया — एक क्लिक में खुलेगा!`
                      : `${label} link copied — opens in one click!`
                  );
                  setTimeout(() => setShareToast(''), 4000);
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl shadow-xs hover:opacity-95 whitespace-nowrap cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              {isHi ? 'रिजल्ट शेयर करें' : 'Share Result'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('result')}
              className="text-xs font-semibold text-[#3B21A8] hover:underline whitespace-nowrap cursor-pointer"
            >
              {isHi ? 'सभी देखें →' : 'See All →'}
            </button>
          </div>
        </div>

        {shareToast && (
          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{shareToast}</span>
          </div>
        )}

        {/* 6 Class / Exam Result Category Options */}
        <div className="flex flex-wrap gap-2">
          {resultCategoryTabs.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedResultCategory(cat)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                selectedResultCategory === cat
                  ? 'bg-gradient-to-r from-[#28157A] to-[#4C2CE0] text-white border-transparent shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-indigo-100 hover:border-[#3B21A8]'
              }`}
            >
              {cat} Result
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSelectedResultCategory('All')}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
              selectedResultCategory === 'All'
                ? 'bg-gradient-to-r from-[#28157A] to-[#4C2CE0] text-white border-transparent shadow-xs'
                : 'bg-slate-50 text-slate-700 border-indigo-100 hover:border-[#3B21A8]'
            }`}
          >
            {isHi ? 'सभी Result' : 'All Results'}
          </button>
        </div>

        {/* Name Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={offResultQuery}
            onChange={(e) => setOffResultQuery(e.target.value)}
            placeholder={
              isHi
                ? 'छात्र या पिता का नाम सर्च करें...'
                : 'Search by Student or Father Name...'
            }
            className="w-full pl-10 pr-9 py-2 text-sm bg-slate-50 border border-indigo-200 rounded-xl focus:outline-none focus:border-[#3B21A8] focus:bg-white transition-colors"
          />
          {offResultQuery && (
            <button
              type="button"
              onClick={() => setOffResultQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {(() => {
          const q = offResultQuery.trim().toLowerCase();
          const matchedResults = offlineResults.filter((res) => {
            const catMatch =
              selectedResultCategory === 'All' || res.examCategory === selectedResultCategory;
            if (!catMatch) return false;
            if (!q) return true;
            return (
              (res.studentName ?? '').toLowerCase().includes(q) ||
              (res.fatherName ?? '').toLowerCase().includes(q) ||
              (res.rollNumber ?? '').toLowerCase().includes(q) ||
              res.titleHi.toLowerCase().includes(q)
            );
          });

          if (matchedResults.length === 0) {
            return (
              <div className="p-6 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
                {q
                  ? isHi
                    ? `"${offResultQuery}" नाम से कोई रिजल्ट नहीं मिला।`
                    : `No student result found matching "${offResultQuery}".`
                  : isHi
                    ? 'अभी कोई ऑफलाइन रिजल्ट अपलोड नहीं है।'
                    : 'No offline exam results uploaded yet.'}
              </div>
            );
          }

          return (
            <div className="rounded-xl border border-indigo-100 overflow-hidden">
              <div className="grid grid-cols-12 gap-2 px-3 sm:px-4 py-2.5 bg-gradient-to-r from-[#28157A] to-[#4C2CE0] text-white text-xs font-bold">
                <div className="col-span-5">{isHi ? 'छात्र का नाम' : 'Student Name'}</div>
                <div className="col-span-4">{isHi ? 'पिता का नाम' : "Father's Name"}</div>
                <div className="col-span-3 text-right">{isHi ? 'कुल अंक' : 'Total Marks'}</div>
              </div>
              <div className="divide-y divide-slate-100 bg-white">
                {matchedResults.map((res) => {
                  const hasMarks = Boolean(res.subjectMarks && res.subjectMarks.length > 0);
                  const summary = hasMarks
                    ? calculateBoardResultSummary(res.subjectMarks, res.division)
                    : null;
                  const defaultOpenTab = hasMarks ? 'marksheet' : res.photoUrl ? 'photo' : 'pdf';

                  return (
                    <button
                      key={res.id}
                      type="button"
                      onClick={() => setViewerState({ result: res, tab: defaultOpenTab })}
                      className="w-full grid grid-cols-12 gap-2 items-center px-3 sm:px-4 py-2.5 text-left hover:bg-indigo-50/60 transition-colors cursor-pointer"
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
          );
        })()}
      </section>

      {/* Latest Classes & Live/Notice Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Latest Classes */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-indigo-100/80 shadow-xs p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">
              {isHi ? 'Latest Classes' : 'Latest Classes'}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('classes')}
              className="text-xs font-semibold text-[#3B21A8] hover:underline cursor-pointer"
            >
              {isHi ? 'See All' : 'See All'}
            </button>
          </div>

          <div className="space-y-3">
            {classes.slice(0, 3).map((cls) => (
              <button
                key={cls.id}
                type="button"
                onClick={() => onNavigate('classes')}
                className="w-full text-left p-2.5 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/40 transition-colors flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-24 h-14 rounded-lg overflow-hidden bg-slate-900 shrink-0">
                    <img
                      src={ASSETS.classroom}
                      alt={cls.titleEn}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-80"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="w-7 h-7 rounded-full bg-white/90 text-[#28157A] flex items-center justify-center">
                        <Play className="w-3.5 h-3.5 ml-0.5" />
                      </span>
                    </div>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {isHi ? cls.titleHi : cls.titleEn}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {cls.courseCategory} · {cls.durationLabel} · {cls.instructor}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            ))}
          </div>
        </section>

        {/* Live Now & Notice Board Preview */}
        <section className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-2xl border border-indigo-100/80 shadow-xs p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-900">
                {isHi ? 'Live Class Now' : 'Live Class Now'}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('live')}
                className="text-xs font-semibold text-[#3B21A8] hover:underline cursor-pointer"
              >
                {isHi ? 'Join Live →' : 'Join Live →'}
              </button>
            </div>
            {liveSessions.slice(0, 2).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onNavigate('live')}
                className="w-full text-left py-2.5 border-b border-slate-100 last:border-b-0 flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-rose-600">
                    {s.status === 'live' ? '● LIVE NOW' : s.dateLabel} · {s.timeSlot}
                  </p>
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {isHi ? s.titleHi : s.titleEn}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-indigo-100/80 shadow-xs p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-900">
                {isHi ? 'Notice Board' : 'Notice Board'}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('notice')}
                className="text-xs font-semibold text-[#3B21A8] hover:underline cursor-pointer"
              >
                {isHi ? 'See All' : 'See All'}
              </button>
            </div>
            <div className="space-y-2.5">
              {notices.slice(0, 2).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => onNavigate('notice')}
                  className="w-full text-left flex items-start gap-2.5 py-1.5 cursor-pointer hover:text-[#3B21A8]"
                >
                  <Bell className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {isHi ? n.titleHi : n.titleEn}
                    </p>
                    <p className="text-xs text-slate-500">Date : {n.date}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* More Modal / Sheet for all 20 modules */}
      {moreOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900">
                {isHi ? 'सभी फीचर्स (All App Modules)' : 'All GYAN DHARA Modules'}
              </h3>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="p-2 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3 py-5">
              {[
                { route: 'dashboard' as PageRoute, label: 'Dashboard', icon: LayoutGrid },
                { route: 'homework' as PageRoute, label: 'Homework', icon: FileText },
                { route: 'progress' as PageRoute, label: 'Progress', icon: Award },
                { route: 'notice' as PageRoute, label: 'Notice Board', icon: Megaphone },
                { route: 'search' as PageRoute, label: 'Search', icon: Search },
                { route: 'subscription' as PageRoute, label: 'Subscription', icon: CreditCard },
                { route: 'teacher' as PageRoute, label: 'Teacher Panel', icon: Users },
                { route: 'support' as PageRoute, label: 'Help & Support', icon: HelpCircle },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.route}
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      onNavigate(m.route);
                    }}
                    className="p-3 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 flex flex-col items-center gap-2 text-center cursor-pointer"
                  >
                    <Icon className="w-5 h-5 text-[#3B21A8]" />
                    <span className="text-xs font-semibold text-slate-800">{m.label}</span>
                  </button>
                );
              })}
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
