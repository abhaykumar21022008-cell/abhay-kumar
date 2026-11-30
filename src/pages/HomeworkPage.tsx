import React, { useState } from 'react';
import { CheckCircle2, FileText, FileUp, Send } from 'lucide-react';
import { HomeworkItem, LanguageMode } from '../types/academy';

interface HomeworkPageProps {
  lang: LanguageMode;
  homework: HomeworkItem[];
  onSubmitHomework: (id: string, answerText: string, fileName: string) => void;
}

export const HomeworkPage: React.FC<HomeworkPageProps> = ({
  lang,
  homework,
  onSubmitHomework,
}) => {
  const isHi = lang === 'hi';
  const [tab, setTab] = useState<'Homework' | 'Assignment'>('Homework');
  const [activeId, setActiveId] = useState<string>(homework[0]?.id || '');
  const [answerText, setAnswerText] = useState('');
  const [fileName, setFileName] = useState('');

  const filtered = homework.filter((h) => h.itemType === tab);
  const selected = homework.find((h) => h.id === activeId) || filtered[0] || homework[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !answerText.trim()) return;
    onSubmitHomework(selected.id, answerText.trim(), fileName || 'answer_sheet.pdf');
    setAnswerText('');
    setFileName('');
  };

  return (
    <div className="space-y-5">
      {/* Segmented Toggle: Homework | Assignment */}
      <div className="grid grid-cols-2 gap-2 p-1.5 bg-white rounded-2xl border border-indigo-100 shadow-xs max-w-md">
        {(['Homework', 'Assignment'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              tab === t
                ? 'bg-gradient-to-r from-[#28157A] to-[#4C2CE0] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 space-y-3">
          {filtered.map((hw) => {
            const isSelected = hw.id === selected?.id;
            return (
              <button
                key={hw.id}
                type="button"
                onClick={() => setActiveId(hw.id)}
                className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-50/70 border-[#3B21A8]'
                    : 'bg-white border-indigo-100/80 hover:border-indigo-300'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5 text-blue-700" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {isHi ? hw.titleHi : hw.titleEn}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">Due : {hw.dueDate}</p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-lg text-xs font-bold shrink-0 ${
                    hw.status === 'submitted' || hw.status === 'graded'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
                >
                  {hw.status === 'graded'
                    ? hw.marks || 'Graded'
                    : hw.status === 'submitted'
                      ? 'Submitted'
                      : 'Pending'}
                </span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl border border-indigo-100 shadow-xs p-6">
          {selected && (
            <div className="space-y-4">
              <div className="pb-3 border-b border-slate-100">
                <p className="text-xs font-semibold text-[#3B21A8]">
                  {selected.subject} · Due {selected.dueDate}
                </p>
                <h2 className="text-base font-bold text-slate-900 mt-0.5">
                  {isHi ? selected.titleHi : selected.titleEn}
                </h2>
              </div>

              {selected.status === 'pending' ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <textarea
                    rows={4}
                    value={answerText}
                    onChange={(e) => setAnswerText(e.target.value)}
                    placeholder={isHi ? 'अपना उत्तर लिखें...' : 'Write your answer here...'}
                    className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#3B21A8]"
                  />
                  <label className="flex items-center gap-3 px-4 py-3 border border-dashed border-slate-300 rounded-xl bg-slate-50 cursor-pointer text-xs text-slate-700">
                    <FileUp className="w-4 h-4 text-[#3B21A8]" />
                    <span>{fileName || 'Attach PDF / Answer Photo'}</span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => setFileName(e.target.files?.[0]?.name || '')}
                    />
                  </label>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Submit {selected.itemType}
                  </button>
                </form>
              ) : (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  <div className="text-xs text-emerald-900 space-y-1">
                    <p className="font-bold">Submitted Successfully</p>
                    <p>{selected.submissionText}</p>
                    {selected.attachedFileName && (
                      <p className="font-mono text-emerald-800">{selected.attachedFileName}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
