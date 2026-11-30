import React, { useState } from 'react';
import { Bell } from 'lucide-react';
import { LanguageMode, NoticeItem } from '../types/academy';

interface NoticePageProps {
  lang: LanguageMode;
  notices: NoticeItem[];
}

export const NoticePage: React.FC<NoticePageProps> = ({ lang, notices }) => {
  const isHi = lang === 'hi';
  const [category, setCategory] = useState('ALL');
  const filtered = notices.filter((n) => category === 'ALL' || n.category === category);

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <div className="flex flex-wrap items-center gap-2">
        {['ALL', 'Batch Schedule', 'Scholarship', 'Exam Alert'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-full border cursor-pointer ${
              category === cat
                ? 'bg-gradient-to-r from-[#28157A] to-[#4C2CE0] text-white border-transparent'
                : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            {cat === 'ALL' ? (isHi ? 'सभी सूचनाएं' : 'All') : cat}
          </button>
        ))}
      </div>

      <div className="space-y-3.5">
        {filtered.map((notice) => (
          <article
            key={notice.id}
            className="bg-white rounded-2xl border border-indigo-100/80 shadow-xs p-5 flex items-start gap-3.5"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {isHi ? notice.titleHi : notice.titleEn}
              </h2>
              <p className="text-xs font-medium text-slate-500 mt-0.5 mb-2">
                Date : {notice.date} · {notice.category}
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">
                {isHi ? notice.bodyHi : notice.bodyEn}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
