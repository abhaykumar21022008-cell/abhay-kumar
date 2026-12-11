import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  CreditCard,
  Loader2,
  LogIn,
  LogOut,
  Pencil,
  Receipt,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { compressAvatarPhoto } from '../utils/userDirectory';
import { PaymentReceiptModal } from '../components/PaymentReceiptModal';
import { ASSETS } from '../data/academyData';
import {
  AppConfig,
  AuthSession,
  Course,
  LanguageMode,
  PageRoute,
  PaymentRecord,
  StudentProfile,
} from '../types/academy';

interface ProfilePageProps {
  lang: LanguageMode;
  appConfig?: AppConfig;
  profile: StudentProfile;
  isLoggedIn: boolean;
  authSession: AuthSession;
  isFirebaseAdmin: boolean;
  courses: Course[];
  payments: PaymentRecord[];
  onUpdateProfile: (updated: StudentProfile) => void;
  onUpdatePhoto?: (photoUrl: string | undefined) => void;
  onNavigate: (route: PageRoute) => void;
  onLogout: () => Promise<void> | void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  lang,
  appConfig,
  profile,
  isLoggedIn,
  authSession,
  isFirebaseAdmin,
  courses,
  payments,
  onUpdateProfile,
  onUpdatePhoto,
  onNavigate,
  onLogout,
}) => {
  const isHi = lang === 'hi';
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [form, setForm] = useState<StudentProfile>(profile);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<PaymentRecord | null>(null);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const enrolled = courses.filter((c) => c.enrolled);
  const myPayments = payments.filter(
    (p) =>
      p.rollNumber.toLowerCase() === profile.rollNumber.toLowerCase() ||
      p.studentName.toLowerCase() === profile.name.toLowerCase()
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(form);
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const customPhoto = profile.photoUrl || (isLoggedIn ? authSession.photoUrl : undefined);
  const avatarSrc = customPhoto || ASSETS.studentAvatar;

  const handlePickPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onUpdatePhoto) return;
    setPhotoError('');
    setPhotoBusy(true);
    try {
      const dataUrl = await compressAvatarPhoto(file);
      onUpdatePhoto(dataUrl);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setPhotoError(
        err instanceof Error
          ? err.message
          : isHi
            ? 'फोटो अपलोड करने में समस्या आई।'
            : 'Failed to update photo.'
      );
    } finally {
      setPhotoBusy(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Student Identity & Account Status Card */}
      <div className="bg-white rounded-2xl border border-indigo-100 shadow-xs p-6 text-center relative">
        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          className="absolute right-4 top-4 p-2 rounded-xl bg-indigo-50 text-[#3B21A8] hover:bg-indigo-100 cursor-pointer"
          aria-label="Edit Profile"
        >
          <Pencil className="w-4 h-4" />
        </button>

        <div className="relative inline-block">
          <img
            src={avatarSrc}
            alt={profile.name}
            referrerPolicy="no-referrer"
            className="w-24 h-24 rounded-full object-cover border-4 border-indigo-100 mx-auto"
          />
          {onUpdatePhoto && (
            <button
              type="button"
              disabled={photoBusy}
              onClick={() => photoInputRef.current?.click()}
              title={isHi ? 'फोटो लगाएं / बदलें' : 'Add / Change Photo'}
              className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#28157A] text-white border-2 border-white shadow-sm hover:bg-[#4C2CE0] flex items-center justify-center cursor-pointer disabled:opacity-60"
            >
              {photoBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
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

        {onUpdatePhoto && (
          <div className="mt-2.5 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={photoBusy}
              onClick={() => photoInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3B21A8] bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 py-1 rounded-full cursor-pointer disabled:opacity-60"
            >
              <Camera className="w-3.5 h-3.5" />
              {customPhoto ? (isHi ? 'फोटो बदलें' : 'Change Photo') : isHi ? 'फोटो लगाएं' : 'Add Photo'}
            </button>
            {customPhoto && (
              <button
                type="button"
                onClick={() => onUpdatePhoto(undefined)}
                className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-2.5 py-1 rounded-full cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                {isHi ? 'हटाएं' : 'Remove'}
              </button>
            )}
          </div>
        )}
        {photoError && (
          <p className="mt-2 text-xs font-semibold text-rose-700">{photoError}</p>
        )}

        <h1 className="text-xl font-bold text-slate-900 mt-3">
          {isLoggedIn ? authSession.name || profile.name : profile.name}
        </h1>
        <p className="text-xs font-mono font-bold text-[#3B21A8] mt-0.5">
          ID : {profile.rollNumber}
        </p>
        <p className="text-xs text-slate-500 mt-1">
          {profile.targetExam} · {profile.city}
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          {isLoggedIn ? (
            <>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {authSession.method === 'google'
                  ? isHi
                    ? 'Google से लॉगिन सक्रिय'
                    : 'Google Signed In'
                  : isHi
                    ? 'खाता सक्रिय है'
                    : 'Account Active'}
              </span>
              {isFirebaseAdmin && (
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#28157A] hover:bg-[#3B21A8] px-3 py-1 rounded-full cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                  {isHi ? 'Admin Panel खोलें' : 'Admin Console'}
                </button>
              )}
              <button
                type="button"
                onClick={() => void onLogout()}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-1 rounded-full cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                {isHi ? 'लॉगआउट' : 'Logout'}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] px-4 py-1.5 rounded-full shadow-xs cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              {isHi ? 'अपने खाते में लॉगिन करें' : 'Sign In to Account'}
            </button>
          )}
        </div>

        {saved && (
          <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Profile Updated
          </div>
        )}
      </div>

      {/* Details / Edit Form */}
      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-indigo-100 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900">
            {isHi ? 'छात्र विवरण' : 'Student Details'}
          </h2>
          {!editing && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="text-xs font-bold text-[#3B21A8] hover:underline cursor-pointer"
            >
              Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Full Name</label>
            <input
              type="text"
              disabled={!editing}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl disabled:opacity-80"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Mobile</label>
            <input
              type="text"
              disabled={!editing}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl disabled:opacity-80"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Email</label>
            <input
              type="email"
              disabled={!editing}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl disabled:opacity-80"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">City</label>
            <input
              type="text"
              disabled={!editing}
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl disabled:opacity-80"
            />
          </div>
        </div>

        {editing && (
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Changes
          </button>
        )}

        <div className="pt-3 border-t border-slate-100">
          <p className="text-xs font-bold text-slate-700 mb-2">
            Enrolled Courses ({enrolled.length})
          </p>
          <div className="space-y-1 text-xs text-slate-600">
            {enrolled.map((c) => (
              <p key={c.id}>· {isHi ? c.titleHi : c.titleEn}</p>
            ))}
          </div>
        </div>
      </form>

      {/* Course Payment Details & Receipts */}
      <div className="bg-white rounded-2xl border border-indigo-100 shadow-xs p-5 space-y-3">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-[#3B21A8]" />
            {isHi ? `कोर्स पेमेंट विवरण (${myPayments.length})` : `Course Payment Details (${myPayments.length})`}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('subscription')}
            className="text-xs font-bold text-[#3B21A8] hover:underline cursor-pointer whitespace-nowrap"
          >
            {isHi ? 'सभी पेमेंट / नया बैच खरीदें →' : 'All Payments / Buy Batch →'}
          </button>
        </div>

        {myPayments.length === 0 ? (
          <p className="text-xs text-slate-500 py-2">
            {isHi ? 'अभी कोई कोर्स पेमेंट रिकॉर्ड नहीं है।' : 'No payment records found yet.'}
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {myPayments.map((rec) => (
              <div key={rec.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{rec.courseTitle}</p>
                  <p className="text-[11px] text-slate-500 font-mono">
                    {rec.receiptNo} · {rec.paidAt} · {rec.paymentMethod}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-mono font-extrabold tabular-nums text-emerald-700">
                    ₹{rec.amountInr.toLocaleString('en-IN')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveReceipt(rec)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-[#3B21A8] bg-indigo-50 hover:bg-indigo-100 rounded-lg cursor-pointer"
                  >
                    <Receipt className="w-3 h-3" />
                    {isHi ? 'रसीद' : 'Receipt'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <PaymentReceiptModal
        lang={lang}
        record={activeReceipt}
        brandName={appConfig?.brandName}
        helplinePhone={appConfig?.helplinePhone}
        onClose={() => setActiveReceipt(null)}
      />
    </div>
  );
};
