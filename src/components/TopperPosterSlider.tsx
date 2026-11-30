import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { TopperPosterSlide } from '../types/academy';

interface TopperPosterSliderProps {
  posters: TopperPosterSlide[];
  onPosterClick?: () => void;
}

export const TopperPosterSlider: React.FC<TopperPosterSliderProps> = ({
  posters,
  onPosterClick,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const count = posters.length;

  useEffect(() => {
    if (activeIdx >= count && count > 0) {
      setActiveIdx(0);
    }
  }, [activeIdx, count]);

  useEffect(() => {
    if (count <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % count);
    }, 2500);
    return () => window.clearInterval(timer);
  }, [count]);

  if (count === 0) return null;
  const active = posters[activeIdx] || posters[0];

  return (
    <div className="w-full max-w-2xl mx-auto space-y-2">
      <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-indigo-200 bg-slate-900 shadow-sm">
        <button
          type="button"
          onClick={onPosterClick}
          className={`w-full h-full block ${onPosterClick ? 'cursor-pointer' : 'cursor-default'}`}
        >
          <img
            key={active.id}
            src={active.imageUrl}
            alt={active.studentName || active.rankLabel}
            className="w-full h-full object-cover transition-opacity duration-500"
          />
          {active.showCaptionOverlay && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent px-4 py-3 text-left text-white">
              <span className="inline-block px-2 py-0.5 rounded bg-amber-400 text-[#1E1470] text-[10px] font-extrabold uppercase mb-1">
                {active.rankLabel}
              </span>
              <p className="text-sm sm:text-base font-extrabold truncate">
                {active.studentName} · {active.marksLabel}
              </p>
            </div>
          )}
        </button>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => setActiveIdx((prev) => (prev - 1 + count) % count)}
              aria-label="Previous topper poster"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-950/55 hover:bg-slate-950/80 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveIdx((prev) => (prev + 1) % count)}
              aria-label="Next topper poster"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-950/55 hover:bg-slate-950/80 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="flex items-center justify-center gap-1.5">
          {posters.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`Topper poster ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === activeIdx ? 'w-6 bg-[#28157A]' : 'w-2 bg-indigo-200 hover:bg-indigo-300'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
