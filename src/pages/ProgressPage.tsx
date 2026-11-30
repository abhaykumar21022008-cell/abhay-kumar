import React from 'react';
import { SUBJECT_PROGRESS, WEEKLY_STUDY_HOURS } from '../data/academyData';
import { ExamResult, LanguageMode, RecordedClass, StudentProfile } from '../types/academy';

interface ProgressPageProps {
  lang: LanguageMode;
  profile: StudentProfile;
  classes: RecordedClass[];
  results: ExamResult[];
}

export const ProgressPage: React.FC<ProgressPageProps> = ({ lang, profile }) => {
  const isHi = lang === 'hi';
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (profile.overallProgress / 100) * circumference;
  const maxHours = Math.max(...WEEKLY_STUDY_HOURS.map((d) => d.hours), 6);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* My Study Progress Ring + Subject Bars matching screenshot */}
        <section className="lg:col-span-6 bg-white rounded-2xl border border-indigo-100 shadow-xs p-6">
          <h1 className="text-lg font-extrabold text-slate-900 text-center mb-5">
            My Study Progress
          </h1>

          <div className="flex justify-center mb-6">
            <div className="relative w-40 h-40 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140">
                <circle cx="70" cy="70" r={radius} stroke="#E2E8F0" strokeWidth="14" fill="none" />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  stroke="#16A34A"
                  strokeWidth="14"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-3xl font-extrabold font-mono tabular-nums text-slate-900">
                  {profile.overallProgress}%
                </span>
                <span className="text-[11px] font-medium text-slate-500">Overall Progress</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {SUBJECT_PROGRESS.map((sub) => (
              <div key={sub.labelEn}>
                <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-800 mb-1.5">
                  <span>{isHi ? sub.labelHi : sub.labelEn}</span>
                  <span className="font-mono tabular-nums text-slate-900">{sub.percent}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full"
                    style={{ width: `${sub.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Weekly Study Hours Chart */}
        <section className="lg:col-span-6 bg-white rounded-2xl border border-indigo-100 shadow-xs p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {isHi ? 'साप्ताहिक अध्ययन ग्राफ' : 'Weekly Study Hours'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {profile.weeklyHours} hrs logged · {profile.streakDays} day streak
              </p>
            </div>
          </div>

          <svg viewBox="0 0 560 220" className="w-full h-60" role="img" aria-label="Weekly study hours chart">
            {[0, 2, 4, 6].map((tick) => {
              const y = 180 - (tick / maxHours) * 150;
              return (
                <g key={tick}>
                  <line x1="40" y1={y} x2="540" y2={y} stroke="#E2E8F0" strokeWidth="1" />
                  <text x="12" y={y + 4} fontSize="11" fill="#64748B" fontFamily="JetBrains Mono, monospace">
                    {tick}h
                  </text>
                </g>
              );
            })}
            {WEEKLY_STUDY_HOURS.map((item, idx) => {
              const barWidth = 42;
              const x = 64 + idx * 68;
              const barHeight = (item.hours / maxHours) * 150;
              const y = 180 - barHeight;
              return (
                <g key={item.day}>
                  <rect x={x} y={y} width={barWidth} height={barHeight} rx="8" fill="#3B21A8" />
                  <text
                    x={x + barWidth / 2}
                    y={y - 6}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#0F172A"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                  >
                    {item.hours}
                  </text>
                  <text x={x + barWidth / 2} y="202" textAnchor="middle" fontSize="12" fill="#475569">
                    {item.day}
                  </text>
                </g>
              );
            })}
          </svg>
        </section>
      </div>
    </div>
  );
};
