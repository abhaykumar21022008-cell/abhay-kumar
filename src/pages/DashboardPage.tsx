import React, { useRef, useState } from 'react';
import { Award, BarChart3, BookOpen, Camera, CheckCircle2, FileText, Loader2, MonitorPlay, Trash2, User } from 'lucide-react';
import { ASSETS } from '../data/academyData';
import {
  AuthSession,
  Course,
  ExamResult,
  HomeworkItem,
  LanguageMode,
  LiveSession,
  NoticeItem,
  PageRoute,
  RecordedClass,
  StudentProfile,
} from '../types/academy';
import { compressAvatarPhoto } from '../utils/userDirectory';

interface DashboardPageProps {
  lang: LanguageMode;
  profile: StudentProfile;
  isLoggedIn?: boolean;
  authSession?: AuthSession;
  isFirebaseAdmin?: boolean;
  courses: Course[];
  classes: RecordedClass[];
  liveSessions: LiveSession[];
  homework: HomeworkItem[];
  results: ExamResult[];
  notices: NoticeItem[];
  onUpdatePhoto?: (photoUrl: string | undefined) => void;
  onNavigate: (route: PageRoute) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  lang,
  profile,
  isLoggedIn = false,
  authSession,
  isFirebaseAdmin = false,
  courses,
  liveSessions,
  results,
  onUpdatePhoto,
  onNavigate,
}) => {
  const isHi = lang === 'hi';
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoMsg, setPhotoMsg] = useState('');
  const [photoErr, setPhotoErr] = useState('');

  const enrolledCount = courses.filter((c) => c.enrolled).length;
  const testsAttempted = results.length + 10;
  const customPhoto = profile.photoUrl || (isLoggedIn ? authSession?.photoUrl : undefined);
  const avatarSrc = customPhoto || ASSETS.studentAvatar;
  const displayName = (isLoggedIn && authSession?.name) || profile.name;
  const roleLabel = isFirebaseAdmin
    ? 'Admin · Cloud Active'
    : authSession?.role === 'teacher'
      ? 'Teacher'
      : 'Student';

  const handlePickPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onUpdatePhoto) return;
    setPhotoErr('');
    setPhotoMsg('');
    setPhotoBusy(true);
    try {
      const dataUrl = await compressAvatarPhoto(file);
      onUpdatePhoto(dataUrl);
      setPhotoMsg(isHi ? 'आपकी फोटो सफलतापूर्वक अपडेट हो गई!' : 'Profile photo updated!');
      setTimeout(() => setPhotoMsg(''), 3000);
    } catch (err) {
      setPhotoErr(
        err instanceof Error
          ? err.message
          : isHi
            ? 'फोटो अपलोड करने में समस्या आई।'
            : 'Could not upload photo.'
      );
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleRemovePhoto = () => {
    if (!onUpdatePhoto) return;
    setPhotoErr('');
    onUpdatePhoto(undefined);
    setPhotoMsg(isHi ? 'फोटो हटाई गई।' : 'Photo removed.');
    setTimeout(() => setPhotoMsg(''), 2500);
  };

  const shortcutTiles: {
    route: PageRoute;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    bg: string;
    color: string;
  }[] = [
    { route: 'courses', label: 'My Courses', icon: BookOpen, bg: 'bg-orange-100', color: 'text-orange-600' },
    { route: 'classes', label: 'My Classes', icon: MonitorPlay, bg: 'bg-sky-100', color: 'text-sky-600' },
    { route: 'homework', label: 'Assignments', icon: FileText, bg: 'bg-violet-100', color: 'text-violet-600' },
    { route: 'result', label: 'My Result', icon: Award, bg: 'bg-amber-100', color: 'text-amber-600' },
    { route: 'progress', label: 'My Progress', icon: BarChart3, bg: 'bg-blue-100', color: 'text-blue-600' },
    { route: 'profile', label: 'My Profile', icon: User, bg: 'bg-indigo-100', color: 'text-indigo-700' },
  ];

  return (
    <div className="space-y-6">
      {/* Student Identity Card */}
      <section className="bg-white rounded-2xl border border-indigo-100/80 shadow-xs p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <img
                src={avatarSrc}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="w-18 h-18 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-[#3B21A8] shadow-xs"
              />
              {onUpdatePhoto && (
                <button
                  type="button"
                  disabled={photoBusy}
                  onClick={() => photoInputRef.current?.click()}
                  title={isHi ? 'फोटो लगाएं या बदलें' : 'Add or Change Photo'}
                  aria-label={isHi ? 'फोटो लगाएं या बदलें' : 'Add or Change Photo'}
                  className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#28157A] text-white border-2 border-white shadow-sm hover:bg-[#4C2CE0] flex items-center justify-center cursor-pointer disabled:opacity-60"
                >
                  {photoBusy ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Camera className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePickPhoto}
                className="hidden"
              />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-slate-900 truncate">{displayName}</h1>
              <p className="text-xs font-medium text-slate-500 capitalize">
                {roleLabel} {isLoggedIn ? '· Signed In' : ''}
              </p>
              <p className="text-xs font-mono font-semibold text-[#3B21A8] mt-0.5">
                ID : {profile.rollNumber}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
            {onUpdatePhoto && (
              <>
                <button
                  type="button"
                  disabled={photoBusy}
                  onClick={() => photoInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl hover:opacity-95 whitespace-nowrap cursor-pointer disabled:opacity-60 shadow-xs"
                >
                  {photoBusy ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Camera className="w-3.5 h-3.5" />
                  )}
                  {customPhoto
                    ? isHi
                      ? 'फोटो बदलें'
                      : 'Change Photo'
                    : isHi
                      ? 'फोटो लगाएं'
                      : 'Add Photo'}
                </button>
                {customPhoto && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    title={isHi ? 'फोटो हटाएं' : 'Remove Photo'}
                    className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl hover:bg-rose-100 whitespace-nowrap cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{isHi ? 'हटाएं' : 'Remove'}</span>
                  </button>
                )}
              </>
            )}
            {isFirebaseAdmin && (
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="px-4 py-2 text-xs font-bold text-white bg-[#28157A] rounded-xl hover:bg-[#3B21A8] whitespace-nowrap cursor-pointer"
              >
                {isHi ? 'एडमिन पैनल' : 'Admin Console'}
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate(isLoggedIn ? 'profile' : 'login')}
              className="px-4 py-2 text-xs font-bold text-[#3B21A8] bg-indigo-50 border border-indigo-200 rounded-xl hover:bg-indigo-100 whitespace-nowrap cursor-pointer"
            >
              {isLoggedIn
                ? isHi
                  ? 'प्रोफाइल देखें'
                  : 'My Profile'
                : isHi
                  ? 'लॉगिन करें'
                  : 'Login'}
            </button>
          </div>
        </div>

        {photoMsg && (
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{photoMsg}</span>
          </div>
        )}
        {photoErr && (
          <div className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-xl">
            {photoErr}
          </div>
        )}
      </section>

      {/* 3 Stat Tiles matching screenshot: Enrolled Courses | Tests Attempted | Overall Progress */}
      <section className="grid grid-cols-3 gap-3 sm:gap-5">
        <div className="bg-white rounded-2xl border border-indigo-100/80 shadow-xs p-4 text-center">
          <p className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[#2563EB]">
            {enrolledCount}
          </p>
          <p className="text-xs font-semibold text-slate-700 mt-1 leading-tight">
            Enrolled<br />Courses
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-indigo-100/80 shadow-xs p-4 text-center">
          <p className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[#7C3AED]">
            {testsAttempted}
          </p>
          <p className="text-xs font-semibold text-slate-700 mt-1 leading-tight">
            Tests<br />Attempted
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-indigo-100/80 shadow-xs p-4 text-center">
          <p className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[#DC2626]">
            {profile.overallProgress}%
          </p>
          <p className="text-xs font-semibold text-slate-700 mt-1 leading-tight">
            Overall<br />Progress
          </p>
        </div>
      </section>

      {/* 6-Tile Quick Dashboard Grid */}
      <section className="grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-4">
        {shortcutTiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.route}
              type="button"
              onClick={() => onNavigate(tile.route)}
              className="bg-white rounded-2xl p-4 border border-indigo-100/80 shadow-xs hover:shadow-md hover:border-indigo-300 transition-all flex flex-col items-center justify-center gap-2.5 text-center cursor-pointer"
            >
              <div className={`w-12 h-12 rounded-xl ${tile.bg} flex items-center justify-center`}>
                <Icon className={`w-6 h-6 ${tile.color}`} />
              </div>
              <span className="text-xs font-semibold text-slate-800">{tile.label}</span>
            </button>
          );
        })}
      </section>

      {/* Today's Live Classes & Quick Actions */}
      <section className="bg-white rounded-2xl border border-indigo-100/80 shadow-xs p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-900">
            {isHi ? 'आज का लाइव शेड्यूल' : "Today's Live Schedule"}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('live')}
            className="text-xs font-bold text-[#3B21A8] hover:underline cursor-pointer"
          >
            {isHi ? 'सभी देखें →' : 'See All →'}
          </button>
        </div>
        <div className="divide-y divide-slate-100">
          {liveSessions.slice(0, 3).map((s) => (
            <div key={s.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 tabular-nums">
                  {s.examCategory} · {s.timeSlot} ·{' '}
                  <span className={s.status === 'live' ? 'text-rose-600 font-bold' : 'text-slate-600'}>
                    {s.status === 'live' ? 'LIVE NOW' : s.dateLabel}
                  </span>
                </p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">{isHi ? s.titleHi : s.titleEn}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('live')}
                className="px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl hover:opacity-95 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {s.status === 'live' ? 'Join Live' : 'View'}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
