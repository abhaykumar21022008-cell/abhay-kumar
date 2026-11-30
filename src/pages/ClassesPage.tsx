import React, { useState } from 'react';
import { Bookmark, CheckCircle2, Pause, Play } from 'lucide-react';
import { ASSETS } from '../data/academyData';
import { LanguageMode, PageRoute, RecordedClass } from '../types/academy';
import { getYouTubeEmbedUrl } from '../utils/videoEmbed';

interface ClassesPageProps {
  lang: LanguageMode;
  classes: RecordedClass[];
  onToggleBookmark: (id: string) => void;
  onMarkWatched: (id: string, percent: number) => void;
  onNavigate?: (route: PageRoute) => void;
}

export const ClassesPage: React.FC<ClassesPageProps> = ({
  lang,
  classes,
  onToggleBookmark,
  onMarkWatched,
  onNavigate,
}) => {
  const isHi = lang === 'hi';
  const [tab, setTab] = useState<'recorded' | 'live'>('recorded');
  const [selectedId, setSelectedId] = useState<string>(classes[0]?.id || '');
  const [isPlaying, setIsPlaying] = useState(false);

  const activeClass = classes.find((c) => c.id === selectedId) || classes[0];
  const ytEmbedUrl = getYouTubeEmbedUrl(activeClass?.videoUrl);

  return (
    <div className="space-y-5">
      {/* Segmented Toggle: Recorded Classes | Live Classes */}
      <div className="grid grid-cols-2 gap-2 p-1.5 bg-white rounded-2xl border border-indigo-100 shadow-xs max-w-md">
        <button
          type="button"
          onClick={() => setTab('recorded')}
          className={`py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
            tab === 'recorded'
              ? 'bg-gradient-to-r from-[#28157A] to-[#4C2CE0] text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Recorded Classes
        </button>
        <button
          type="button"
          onClick={() => {
            if (onNavigate) onNavigate('live');
            else setTab('live');
          }}
          className={`py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
            tab === 'live'
              ? 'bg-gradient-to-r from-[#28157A] to-[#4C2CE0] text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Live Classes
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Video Player Stage */}
        {activeClass && (
          <div className="lg:col-span-7 bg-white rounded-2xl border border-indigo-100 shadow-xs overflow-hidden">
            <div className="relative aspect-video bg-slate-900">
              {ytEmbedUrl ? (
                <iframe
                  src={ytEmbedUrl}
                  title={activeClass.titleEn}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : activeClass.videoUrl ? (
                <video
                  key={activeClass.videoUrl}
                  src={activeClass.videoUrl}
                  poster={activeClass.thumbnailUrl || ASSETS.classroom}
                  controls
                  className="w-full h-full object-contain bg-black"
                />
              ) : (
                <>
                  <img
                    src={activeClass.thumbnailUrl || ASSETS.classroom}
                    alt={activeClass.titleEn}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-slate-950/40 p-5 flex flex-col justify-between text-white">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-amber-300">
                        {activeClass.courseCategory} · {activeClass.subject}
                      </span>
                      <span className="font-mono tabular-nums">{activeClass.durationLabel}</span>
                    </div>
                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={() => setIsPlaying((p) => !p)}
                        className="w-16 h-16 rounded-full bg-[#3B21A8]/90 hover:bg-[#4C2CE0] text-white flex items-center justify-center border-2 border-white/40 cursor-pointer"
                        aria-label={isPlaying ? 'Pause' : 'Play'}
                      >
                        {isPlaying ? <Pause className="w-7 h-7" /> : <Play className="w-7 h-7 ml-0.5" />}
                      </button>
                    </div>
                    <div>
                      <p className="text-xs text-slate-200">{activeClass.instructor}</p>
                      <h2 className="text-base sm:text-lg font-bold">
                        {isHi ? activeClass.titleHi : activeClass.titleEn}
                      </h2>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="p-4 space-y-3 border-t border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold text-[#3B21A8]">
                    {activeClass.courseCategory} · {activeClass.subject} · {activeClass.instructor}
                  </span>
                  <h2 className="text-sm font-bold text-slate-900">
                    {isHi ? activeClass.titleHi : activeClass.titleEn}
                  </h2>
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    Progress: {activeClass.watchedPercent}% · {activeClass.durationLabel}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(activeClass.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border cursor-pointer ${
                      activeClass.bookmarked
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    {activeClass.bookmarked ? 'Saved' : 'Bookmark'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onMarkWatched(activeClass.id, activeClass.watchedPercent === 100 ? 0 : 100)
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {activeClass.watchedPercent === 100 ? 'Completed' : 'Mark Complete'}
                  </button>
                </div>
              </div>

              {(activeClass.description || activeClass.summaryPoints.length > 0) && (
                <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 space-y-1">
                  {activeClass.description && <p className="font-medium text-slate-700">{activeClass.description}</p>}
                  {activeClass.summaryPoints.length > 0 && (
                    <ul className="list-disc pl-4 space-y-0.5">
                      {activeClass.summaryPoints.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Lecture Cards List matching screenshot */}
        <div className="lg:col-span-5 space-y-3">
          {classes.map((cls) => {
            const selected = cls.id === activeClass?.id;
            return (
              <button
                key={cls.id}
                type="button"
                onClick={() => {
                  setSelectedId(cls.id);
                  setIsPlaying(true);
                }}
                className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center gap-3.5 cursor-pointer ${
                  selected
                    ? 'bg-indigo-50/70 border-[#3B21A8] shadow-xs'
                    : 'bg-white border-indigo-100/80 hover:border-indigo-300'
                }`}
              >
                <div className="relative w-28 h-16 rounded-xl overflow-hidden bg-slate-900 shrink-0">
                  <img
                    src={cls.thumbnailUrl || ASSETS.classroom}
                    alt={cls.titleEn}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-85"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="w-7 h-7 rounded-full bg-white/90 text-[#28157A] flex items-center justify-center">
                      <Play className="w-3.5 h-3.5 ml-0.5" />
                    </span>
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold text-[#3B21A8]">{cls.courseCategory}</p>
                  <p className="text-sm font-bold text-slate-900 leading-snug">
                    {isHi ? cls.titleHi : cls.titleEn}
                  </p>
                  <p className="text-xs font-mono text-[#3B21A8] mt-1 tabular-nums flex items-center gap-1.5">
                    <span>▶ {cls.durationLabel}</span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-500 font-sans">{cls.subject}</span>
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
