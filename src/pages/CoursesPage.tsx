import React, { useState } from 'react';
import { BookOpen, Check, ChevronRight, GraduationCap, Shield, X } from 'lucide-react';
import { Course, LanguageMode, PageRoute } from '../types/academy';

interface CoursesPageProps {
  lang: LanguageMode;
  courses: Course[];
  categories?: string[];
  onNavigate: (route: PageRoute) => void;
  onSelectCourseToBuy: (courseId: string) => void;
}

export const CoursesPage: React.FC<CoursesPageProps> = ({
  lang,
  courses,
  categories,
  onNavigate,
  onSelectCourseToBuy,
}) => {
  const isHi = lang === 'hi';
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [activeCat, setActiveCat] = useState<string>('All');

  const getExamBadgeIcon = (cat: string) => {
    switch (cat) {
      case 'UPSC':
        return Shield;
      case 'BPSC':
      case 'Class 10':
        return GraduationCap;
      default:
        return BookOpen;
    }
  };

  const availableCats = Array.from(
    new Set(['All', ...(categories ?? []), ...courses.map((c) => c.examCategory)])
  );

  const visibleCourses =
    activeCat === 'All' ? courses : courses.filter((c) => c.examCategory === activeCat);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {isHi ? 'सभी कक्षाएं एवं परीक्षा कोर्सेज' : 'All Courses & Batches'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {(categories ?? ['Class 10', '9th–12th NCERT', 'UPSC', 'BPSC', 'SSC', 'Police']).join(' · ')}
          </p>
        </div>
      </div>

      {/* Category Filter Pills (Class 10, 9, 11, 12, UPSC, BPSC, etc.) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {availableCats.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCat(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border whitespace-nowrap cursor-pointer transition-all shrink-0 ${
              activeCat === cat
                ? 'bg-[#28157A] text-white border-[#28157A]'
                : 'bg-white text-slate-700 border-indigo-100 hover:border-indigo-300'
            }`}
          >
            {cat === 'All' ? (isHi ? 'सभी (All)' : 'All') : cat}
          </button>
        ))}
      </div>

      {/* Category Cards matching reference screenshot */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleCourses.map((course) => {
          const Icon = getExamBadgeIcon(course.examCategory);
          return (
            <button
              key={course.id}
              type="button"
              onClick={() => setSelectedCourse(course)}
              className="bg-white rounded-2xl border border-indigo-100/80 shadow-xs hover:shadow-md hover:border-indigo-300 transition-all p-4 flex items-center justify-between gap-4 text-left cursor-pointer"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div
                  className={`w-14 h-14 rounded-2xl ${course.accentColor} flex items-center justify-center shrink-0`}
                >
                  <Icon className="w-7 h-7" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-slate-900 truncate">
                    {isHi ? course.titleHi : course.titleEn}
                  </h2>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {isHi ? course.subtitleHi : course.subtitleEn}
                  </p>
                  <p className="text-xs font-mono font-bold text-[#3B21A8] mt-1 tabular-nums">
                    ₹{course.feeInr.toLocaleString('en-IN')} · {course.lecturesCount} Classes
                    {course.enrolled ? ' · Enrolled' : ''}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
            </button>
          );
        })}
      </div>

      {/* Course Details & Syllabus Modal */}
      {selectedCourse && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-indigo-100">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs font-semibold text-[#3B21A8]">
                  {selectedCourse.examCategory} · {selectedCourse.duration} · {selectedCourse.medium}
                </p>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                  {isHi ? selectedCourse.titleHi : selectedCourse.titleEn}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCourse(null)}
                className="p-2 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-3">
              <p className="text-xs text-slate-600">
                Faculty: <span className="font-semibold text-slate-900">{selectedCourse.instructor}</span> · Starts{' '}
                {selectedCourse.startDate}
              </p>
              <ul className="space-y-2 text-sm text-slate-700">
                {selectedCourse.syllabusHighlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
              <div>
                <span className="text-xl font-extrabold font-mono tabular-nums text-slate-900">
                  ₹{selectedCourse.feeInr.toLocaleString('en-IN')}
                </span>
                <span className="ml-2 text-xs text-slate-400 line-through font-mono">
                  ₹{selectedCourse.originalFeeInr.toLocaleString('en-IN')}
                </span>
              </div>
              {selectedCourse.enrolled ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCourse(null);
                    onNavigate('classes');
                  }}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 cursor-pointer"
                >
                  {isHi ? 'क्लास खोलें' : 'Go to Classes'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onSelectCourseToBuy(selectedCourse.id);
                    setSelectedCourse(null);
                    onNavigate('subscription');
                  }}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl hover:opacity-95 cursor-pointer"
                >
                  {isHi ? 'बैच जॉइन करें' : 'Subscribe & Enroll'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
