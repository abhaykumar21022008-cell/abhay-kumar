import React, { useState } from 'react';
import { ClipboardList, FileText, PlayCircle, Search } from 'lucide-react';
import { Course, LanguageMode, PageRoute, RecordedClass, StudyNote, TestSeries } from '../types/academy';

interface SearchPageProps {
  lang: LanguageMode;
  courses: Course[];
  classes: RecordedClass[];
  notes: StudyNote[];
  tests: TestSeries[];
  onNavigate: (route: PageRoute) => void;
}

export const SearchPage: React.FC<SearchPageProps> = ({
  lang,
  courses,
  classes,
  notes,
  tests,
  onNavigate,
}) => {
  const isHi = lang === 'hi';
  const [query, setQuery] = useState('भारतीय संविधान');
  const q = query.trim().toLowerCase();

  const matchedNotes = notes.filter(
    (n) => !q || n.titleHi.toLowerCase().includes(q) || n.titleEn.toLowerCase().includes(q) || n.subject.toLowerCase().includes(q)
  );
  const matchedClasses = classes.filter(
    (c) => !q || c.titleHi.toLowerCase().includes(q) || c.titleEn.toLowerCase().includes(q) || c.subject.toLowerCase().includes(q)
  );
  const matchedTests = tests.filter(
    (t) => !q || t.titleHi.toLowerCase().includes(q) || t.titleEn.toLowerCase().includes(q) || t.examCategory.toLowerCase().includes(q)
  );
  const matchedCourses = courses.filter(
    (c) => !q || c.titleHi.toLowerCase().includes(q) || c.titleEn.toLowerCase().includes(q) || c.examCategory.toLowerCase().includes(q)
  );

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="relative">
        <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="भारतीय संविधान, History, BPSC, SSC..."
          className="w-full pl-12 pr-4 py-3.5 text-sm font-medium bg-white border border-indigo-200 rounded-2xl shadow-xs focus:outline-none focus:border-[#3B21A8]"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {['भारतीय संविधान', 'इतिहास', 'भूगोल', 'BPSC', 'SSC'].map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => setQuery(term)}
            className="px-3 py-1 text-xs font-semibold bg-white border border-slate-200 rounded-full hover:border-indigo-300 cursor-pointer"
          >
            {term}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {matchedNotes.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => onNavigate('notes')}
            className="w-full text-left bg-white rounded-2xl border border-indigo-100/80 shadow-xs p-3.5 flex items-center gap-3.5 hover:border-indigo-300 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 text-rose-600" />
            </div>
            <p className="text-sm font-bold text-slate-900">
              {isHi ? n.titleHi : n.titleEn} – Notes (PDF)
            </p>
          </button>
        ))}

        {matchedClasses.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => onNavigate('classes')}
            className="w-full text-left bg-white rounded-2xl border border-indigo-100/80 shadow-xs p-3.5 flex items-center gap-3.5 hover:border-indigo-300 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center shrink-0">
              <PlayCircle className="w-5 h-5 text-[#3B21A8]" />
            </div>
            <p className="text-sm font-bold text-slate-900">
              {isHi ? c.titleHi : c.titleEn} – Video Class
            </p>
          </button>
        ))}

        {matchedTests.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onNavigate('test')}
            className="w-full text-left bg-white rounded-2xl border border-indigo-100/80 shadow-xs p-3.5 flex items-center gap-3.5 hover:border-indigo-300 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
              <ClipboardList className="w-5 h-5 text-emerald-600" />
            </div>
            <p className="text-sm font-bold text-slate-900">
              {isHi ? t.titleHi : t.titleEn} – Online Test
            </p>
          </button>
        ))}

        {matchedCourses.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => onNavigate('courses')}
            className="w-full text-left bg-white rounded-2xl border border-indigo-100/80 shadow-xs p-3.5 flex items-center gap-3.5 hover:border-indigo-300 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 text-orange-600" />
            </div>
            <p className="text-sm font-bold text-slate-900">
              {isHi ? c.titleHi : c.titleEn} – Course
            </p>
          </button>
        ))}
      </div>
    </div>
  );
};
