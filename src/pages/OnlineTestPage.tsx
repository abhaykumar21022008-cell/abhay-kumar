import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, ChevronRight, ClipboardList, Clock, FileCheck, Flag, Layers, Trophy } from 'lucide-react';
import { ExamResult, LanguageMode, PageRoute, TestSeries } from '../types/academy';

interface OnlineTestPageProps {
  lang: LanguageMode;
  tests: TestSeries[];
  onSubmitTest: (result: ExamResult) => void;
  onNavigate: (route: PageRoute) => void;
}

export const OnlineTestPage: React.FC<OnlineTestPageProps> = ({
  lang,
  tests,
  onSubmitTest,
  onNavigate,
}) => {
  const isHi = lang === 'hi';
  const [activeTest, setActiveTest] = useState<TestSeries | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!activeTest) return;
    if (secondsLeft <= 0) {
      handleFinishTest();
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTest, secondsLeft]);

  const startTest = (test: TestSeries) => {
    setActiveTest(test);
    setCurrentIdx(0);
    setAnswers({});
    setFlagged({});
    setSecondsLeft(test.durationMins * 60);
  };

  const handleFinishTest = () => {
    if (!activeTest) return;
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    const subjectMap: Record<string, { correct: number; total: number }> = {};

    activeTest.questions.forEach((q) => {
      if (!subjectMap[q.subject]) subjectMap[q.subject] = { correct: 0, total: 0 };
      subjectMap[q.subject].total += 1;

      const selected = answers[q.id];
      if (selected === undefined) {
        skipped += 1;
      } else if (selected === q.correctIndex) {
        correct += 1;
        subjectMap[q.subject].correct += 1;
      } else {
        wrong += 1;
      }
    });

    const qCount = Math.max(1, activeTest.questions.length);
    const marksPerQ = activeTest.totalMarks / qCount;
    const rawScore = Math.max(0, Number((correct * marksPerQ - wrong * 0.33).toFixed(2)));
    const attempted = correct + wrong;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

    const newResult: ExamResult = {
      id: `res-${Date.now()}`,
      testId: activeTest.id,
      testTitle: isHi ? activeTest.titleHi : activeTest.titleEn,
      date: '28 Nov 2026',
      score: rawScore,
      totalMarks: activeTest.totalMarks,
      correctCount: correct,
      wrongCount: wrong,
      skippedCount: skipped,
      rank: Math.max(1, 35 - correct * 4),
      totalParticipants: 1420,
      accuracyPercent: accuracy,
      subjectBreakdown: Object.entries(subjectMap).map(([subject, val]) => ({
        subject,
        correct: val.correct,
        total: val.total,
      })),
    };

    onSubmitTest(newResult);
    setActiveTest(null);
    onNavigate('result');
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const getTestStyle = (type: TestSeries['testType']) => {
    switch (type) {
      case 'Chapter Wise Test':
        return { icon: Layers, bg: 'bg-pink-100 text-pink-600' };
      case 'Subject Test':
        return { icon: BookOpen, bg: 'bg-indigo-100 text-indigo-700' };
      case 'Full Length Test':
        return { icon: ClipboardList, bg: 'bg-orange-100 text-orange-600' };
      case 'Previous Year Test':
        return { icon: FileCheck, bg: 'bg-amber-100 text-amber-700' };
      default:
        return { icon: Trophy, bg: 'bg-sky-100 text-sky-600' };
    }
  };

  if (!activeTest) {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {isHi ? 'ऑनलाइन टेस्ट सीरीज' : 'Online Test Series'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {isHi ? 'परीक्षा का प्रकार चुनें और तुरंत मॉक टेस्ट शुरू करें' : 'Choose a test mode to start your timed MCQ exam'}
          </p>
        </div>

        {/* 5 Category Cards matching screenshot */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {tests.map((test) => {
            const style = getTestStyle(test.testType);
            const Icon = style.icon;
            return (
              <button
                key={test.id}
                type="button"
                onClick={() => startTest(test)}
                className="bg-white rounded-2xl border border-indigo-100/80 shadow-xs hover:shadow-md hover:border-indigo-300 transition-all p-4 flex items-center justify-between gap-4 text-left cursor-pointer"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className={`w-12 h-12 rounded-2xl ${style.bg} flex items-center justify-center shrink-0`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-slate-900">{test.testType}</h2>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {isHi ? test.subtitleHi : test.subtitleEn}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const currentQ = activeTest.questions[currentIdx];

  if (!currentQ) {
    return (
      <div className="bg-white rounded-2xl border border-indigo-100 p-6 text-center space-y-3">
        <p className="text-sm font-semibold text-slate-700">
          {isHi ? 'इस टेस्ट में अभी कोई प्रश्न नहीं है।' : 'No questions available in this test yet.'}
        </p>
        <button
          type="button"
          onClick={() => setActiveTest(null)}
          className="px-4 py-2 text-xs font-bold text-white bg-[#3B21A8] rounded-xl cursor-pointer"
        >
          {isHi ? 'वापस जाएं' : 'Back to Tests'}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-indigo-100 shadow-xs p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#3B21A8]">{activeTest.testType}</p>
          <h1 className="text-base font-bold text-slate-900">
            {isHi ? activeTest.titleHi : activeTest.titleEn}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 border border-rose-200 rounded-xl font-mono text-sm font-bold tabular-nums text-rose-700">
            <Clock className="w-4 h-4" />
            {formatTime(secondsLeft)}
          </div>
          <button
            type="button"
            onClick={handleFinishTest}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            Submit
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-indigo-100 shadow-xs p-6">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-4 pb-3 border-b border-slate-100">
            <span className="font-mono font-semibold tabular-nums text-[#3B21A8]">
              Q. {currentIdx + 1} / {activeTest.questions.length} · {currentQ.subject}
            </span>
            <button
              type="button"
              onClick={() => setFlagged((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }))}
              className={`inline-flex items-center gap-1 font-semibold cursor-pointer ${
                flagged[currentQ.id] ? 'text-amber-600' : 'text-slate-500'
              }`}
            >
              <Flag className="w-3.5 h-3.5" />
              Review
            </button>
          </div>

          <p className="text-base font-bold text-slate-900 mb-5">
            {isHi ? currentQ.questionHi : currentQ.questionEn}
          </p>

          <div className="space-y-3">
            {currentQ.options.map((opt, optIdx) => {
              const selected = answers[currentQ.id] === optIdx;
              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: optIdx }))}
                  className={`w-full text-left p-4 rounded-xl border text-sm flex items-center gap-3 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-indigo-50 border-[#3B21A8] text-indigo-950 font-bold'
                      : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <span className="font-mono text-xs font-bold">({String.fromCharCode(65 + optIdx)})</span>
                  <span>{isHi ? opt.hi : opt.en}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-xl disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() =>
                currentIdx < activeTest.questions.length - 1
                  ? setCurrentIdx((i) => i + 1)
                  : handleFinishTest()
              }
              className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer"
            >
              {currentIdx < activeTest.questions.length - 1 ? 'Next' : 'Finish & View Result'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-indigo-100 shadow-xs p-5">
          <h2 className="text-sm font-bold text-slate-900 mb-3">Question Palette</h2>
          <div className="grid grid-cols-5 gap-2">
            {activeTest.questions.map((q, idx) => {
              const isAns = answers[q.id] !== undefined;
              const isFlag = flagged[q.id];
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-10 rounded-xl text-xs font-mono font-bold border cursor-pointer ${
                    idx === currentIdx ? 'ring-2 ring-[#3B21A8]' : ''
                  } ${
                    isFlag
                      ? 'bg-amber-100 text-amber-900 border-amber-300'
                      : isAns
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
