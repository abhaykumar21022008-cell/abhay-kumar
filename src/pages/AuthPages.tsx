import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Home,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { GyanDharaLogo } from '../components/GyanDharaLogo';
import { AuthSession, LanguageMode, PageRoute, UserRole } from '../types/academy';
import { loadRegisteredAccounts, saveRegisteredAccount } from '../utils/userDirectory';

interface AuthPagesProps {
  mode: 'login' | 'signup';
  lang: LanguageMode;
  isLoggedIn: boolean;
  authSession: AuthSession;
  isFirebaseAdmin: boolean;
  authBlockNotice?: string;
  onClearBlockNotice?: () => void;
  onNavigate: (route: PageRoute) => void;
  onAuthSuccess: (
    role: UserRole,
    details?: {
      name?: string;
      email?: string;
      phone?: string;
      photoUrl?: string;
      method?: 'account' | 'whatsapp' | 'google';
    }
  ) => Promise<void> | void;
  onGoogleLogin: (role: UserRole) => Promise<void>;
  onLogout: () => Promise<void>;
}

export const AuthPages: React.FC<AuthPagesProps> = ({
  mode,
  lang,
  isLoggedIn,
  authSession,
  isFirebaseAdmin,
  authBlockNotice = '',
  onClearBlockNotice,
  onNavigate,
  onAuthSuccess,
  onGoogleLogin,
  onLogout,
}) => {
  const isHi = lang === 'hi';
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [logoutBusy, setLogoutBusy] = useState(false);
  const [whatsappMode, setWhatsappMode] = useState(false);
  const [waName, setWaName] = useState('');
  const [waPhone, setWaPhone] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    onClearBlockNotice?.();

    const cleanIdentifier = email.trim();
    if (mode === 'signup') {
      const cleanName = fullName.trim();
      const cleanPhone = phone.replace(/\D/g, '').slice(-10);
      if (!cleanName || !cleanIdentifier || cleanPhone.length < 10 || password.length < 6) {
        setErrorMsg(
          isHi
            ? 'कृपया पूरा नाम, 10 अंकों का मोबाइल नंबर, ईमेल और कम से कम 6 अक्षरों का पासवर्ड दर्ज करें।'
            : 'Please enter full name, 10-digit mobile number, email, and password (min 6 characters).'
        );
        return;
      }
      setSubmitting(true);
      try {
        await onAuthSuccess(selectedRole, {
          name: cleanName,
          email: cleanIdentifier,
          phone: cleanPhone,
          method: 'account',
        });
        saveRegisteredAccount({
          name: cleanName,
          email: cleanIdentifier,
          phone: cleanPhone,
          password,
          role: selectedRole,
        });
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : isHi
              ? 'खाता बनाने में समस्या आई।'
              : 'Could not create account.'
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!cleanIdentifier || !password.trim()) {
      setErrorMsg(isHi ? 'मोबाइल/ईमेल और पासवर्ड आवश्यक है।' : 'Mobile/Email and password are required.');
      return;
    }

    const accounts = loadRegisteredAccounts();
    const cleanDigits = cleanIdentifier.replace(/\D/g, '').slice(-10);
    const matched = accounts.find(
      (a) =>
        a.email.toLowerCase() === cleanIdentifier.toLowerCase() ||
        (cleanDigits.length >= 10 && a.phone === cleanDigits)
    );

    if (!matched) {
      setErrorMsg(
        isHi
          ? 'यह खाता अभी पंजीकृत नहीं है। कृपया पहले "Sign Up" करें या नीचे "Continue with Google" से 1-क्लिक लॉगिन करें।'
          : 'Account not found. Please Sign Up first or use "Continue with Google" below.'
      );
      return;
    }

    if (matched.password !== password) {
      setErrorMsg(
        isHi
          ? 'गलत पासवर्ड! कृपया सही पासवर्ड दर्ज करें।'
          : 'Incorrect password. Please verify and try again.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await onAuthSuccess(selectedRole || matched.role, {
        name: matched.name,
        email: matched.email,
        phone: matched.phone,
        photoUrl: matched.photoUrl,
        method: 'account',
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isHi
            ? 'लॉगिन पूरा नहीं हो सका।'
            : 'Could not sign in.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleClick = async () => {
    setErrorMsg('');
    onClearBlockNotice?.();
    setGoogleBusy(true);
    try {
      await onGoogleLogin(selectedRole);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isHi
            ? 'Google लॉगिन पूरा नहीं हो सका। कृपया दोबारा प्रयास करें।'
            : 'Google Sign-In could not be completed. Please try again.'
      );
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleWhatsAppLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    onClearBlockNotice?.();
    const digits = waPhone.replace(/\D/g, '').slice(-10);
    if (!waName.trim() || digits.length < 10) {
      setErrorMsg(
        isHi
          ? 'कृपया अपना नाम और 10 अंकों का WhatsApp / मोबाइल नंबर लिखें।'
          : 'Please enter your name and 10-digit WhatsApp/mobile number.'
      );
      return;
    }
    setSubmitting(true);
    try {
      await onAuthSuccess(selectedRole, {
        name: waName.trim(),
        phone: digits,
        email: `${digits}@student.gyandhara.in`,
        method: 'whatsapp',
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isHi
            ? 'लॉगिन पूरा नहीं हो सका।'
            : 'Could not sign in.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogoutClick = async () => {
    setLogoutBusy(true);
    try {
      await onLogout();
    } finally {
      setLogoutBusy(false);
    }
  };

  const portalTarget: PageRoute = isFirebaseAdmin
    ? 'admin'
    : authSession.role === 'teacher'
      ? 'teacher'
      : 'dashboard';

  if (isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#F3F4FA] flex flex-col justify-center px-4 py-8">
        <div className="max-w-md w-full mx-auto">
          <button
            type="button"
            onClick={() => onNavigate('index')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#3B21A8] hover:underline mb-4 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {isHi ? 'होम पेज पर लौटें' : 'Back to Home'}
          </button>

          <div className="bg-white rounded-3xl overflow-hidden shadow-xl border border-indigo-100">
            <div className="bg-gradient-to-br from-[#28157A] via-[#3B21A8] to-[#5B21B6] px-6 pt-8 pb-9 text-center text-white rounded-b-[2.5rem]">
              <div className="flex justify-center mb-3">
                {authSession.photoUrl ? (
                  <img
                    src={authSession.photoUrl}
                    alt={authSession.name}
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 rounded-full object-cover border-4 border-white/80 shadow-lg"
                  />
                ) : (
                  <GyanDharaLogo size="lg" />
                )}
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-300/50 text-emerald-100 text-[11px] font-bold mb-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                {isHi ? 'आपका खाता लॉगिन है' : 'Active Signed-In Account'}
              </div>
              <h1 className="text-xl font-extrabold tracking-wide">{authSession.name}</h1>
              {authSession.email && (
                <p className="text-xs text-indigo-100 mt-1">{authSession.email}</p>
              )}
            </div>

            <div className="p-6 space-y-3">
              <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600">
                  {isHi ? 'अकाउंट स्टेटस' : 'Account Role'}
                </span>
                <span className="inline-flex items-center gap-1 font-extrabold text-[#28157A] capitalize">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  {isFirebaseAdmin ? 'Admin (Cloud Sync Active)' : authSession.role}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onNavigate(portalTarget)}
                className="w-full py-3 text-sm font-bold text-white bg-gradient-to-r from-[#28157A] via-[#3B21A8] to-[#5B21B6] rounded-xl shadow-md hover:opacity-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                <LayoutDashboard className="w-4 h-4" />
                {isFirebaseAdmin
                  ? isHi
                    ? 'एडमिन पैनल खोलें'
                    : 'Open Admin Console'
                  : authSession.role === 'teacher'
                    ? isHi
                      ? 'टीचर पैनल खोलें'
                      : 'Open Teacher Panel'
                    : isHi
                      ? 'स्टूडेंट डैशबोर्ड खोलें'
                      : 'Open Student Dashboard'}
              </button>

              <button
                type="button"
                onClick={() => onNavigate('index')}
                className="w-full py-2.5 text-xs font-bold text-[#28157A] bg-indigo-50 hover:bg-indigo-100 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <Home className="w-4 h-4" />
                {isHi ? 'होम पेज देखें' : 'Go to Home Page'}
              </button>

              <button
                type="button"
                disabled={logoutBusy}
                onClick={handleLogoutClick}
                className="w-full py-2.5 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <LogOut className="w-4 h-4" />
                {logoutBusy
                  ? isHi
                    ? 'लॉगआउट हो रहा है...'
                    : 'Logging out...'
                  : isHi
                    ? 'लॉगआउट करें (Logout)'
                    : 'Logout Account'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F4FA] flex flex-col justify-center px-4 py-8">
      <div className="max-w-md w-full mx-auto">
        <button
          type="button"
          onClick={() => onNavigate('index')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#3B21A8] hover:underline mb-4 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {isHi ? 'होम पेज पर लौटें' : 'Back to Home'}
        </button>

        <div className="bg-white rounded-3xl overflow-hidden shadow-xl border border-indigo-100">
          {/* Curved Royal Indigo Header */}
          <div className="bg-gradient-to-br from-[#28157A] via-[#3B21A8] to-[#5B21B6] px-6 pt-8 pb-10 text-center text-white rounded-b-[2.5rem]">
            <div
              className="flex justify-center mb-3 cursor-pointer"
              onDoubleClick={() => onNavigate('admin')}
            >
              <GyanDharaLogo size="lg" />
            </div>
            <h1
              onDoubleClick={() => onNavigate('admin')}
              className="text-2xl font-extrabold tracking-wide select-none"
            >
              GYAN DHARA
            </h1>
            <p className="text-xs text-indigo-100 mt-1">
              {mode === 'login'
                ? isHi
                  ? 'अपने खाते में लॉगिन करें'
                  : 'Sign in to your account'
                : isHi
                  ? 'नया खाता बनाएं'
                  : 'Create a new account'}
            </p>
          </div>

          <div className="p-6 sm:p-7 space-y-5">
            {/* Student / Teacher Toggle */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
              {(
                [
                  { role: 'student', label: 'Student Login' },
                  { role: 'teacher', label: 'Teacher Login' },
                ] as const
              ).map((item) => (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => {
                    setSelectedRole(item.role);
                    setErrorMsg('');
                  }}
                  className={`py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                    selectedRole === item.role
                      ? 'bg-gradient-to-r from-[#28157A] to-[#4C2CE0] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {(errorMsg || authBlockNotice) && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold leading-relaxed">
                {errorMsg || authBlockNotice}
              </div>
            )}

            {whatsappMode ? (
              <form onSubmit={handleWhatsAppLogin} className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <MessageCircle className="w-4 h-4 text-emerald-600" />
                    {isHi ? 'WhatsApp / मोबाइल से लॉगिन' : 'WhatsApp / Mobile Sign In'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setWhatsappMode(false);
                      setErrorMsg('');
                    }}
                    className="text-xs font-semibold text-[#3B21A8] hover:underline cursor-pointer"
                  >
                    {isHi ? 'ईमेल से लॉगिन' : 'Use Email'}
                  </button>
                </div>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={waName}
                    onChange={(e) => setWaName(e.target.value)}
                    placeholder={isHi ? 'आपका पूरा नाम' : 'Your Full Name'}
                    className="w-full pl-10 pr-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#3B21A8]"
                  />
                </div>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={waPhone}
                    onChange={(e) => setWaPhone(e.target.value)}
                    placeholder={isHi ? '10 अंकों का WhatsApp / मोबाइल नंबर' : '10-digit Mobile Number'}
                    className="w-full pl-10 pr-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#3B21A8]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting
                    ? isHi
                      ? 'जाँच हो रही है...'
                      : 'Checking...'
                    : isHi
                      ? 'मोबाइल से आगे बढ़ें'
                      : 'Continue with Mobile'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {mode === 'signup' && (
                  <>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={isHi ? 'पूरा नाम (Full Name)' : 'Full Name'}
                        className="w-full pl-10 pr-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#3B21A8]"
                      />
                    </div>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={isHi ? '10 अंकों का मोबाइल नंबर' : '10-digit Mobile Number'}
                        className="w-full pl-10 pr-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#3B21A8]"
                      />
                    </div>
                  </>
                )}

                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={isHi ? 'ईमेल या मोबाइल नंबर' : 'Email or Mobile Number'}
                    autoComplete="username"
                    className="w-full pl-10 pr-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#3B21A8]"
                  />
                </div>

                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isHi ? 'पासवर्ड' : 'Password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    className="w-full pl-10 pr-11 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#3B21A8]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 text-sm font-bold text-white bg-gradient-to-r from-[#28157A] via-[#3B21A8] to-[#5B21B6] rounded-xl shadow-md hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-60"
                >
                  {submitting
                    ? isHi
                      ? 'कृपया प्रतीक्षा करें...'
                      : 'Please wait...'
                    : mode === 'login'
                      ? isHi
                        ? 'लॉगिन करें (Login)'
                        : 'Login'
                      : isHi
                        ? 'नया खाता बनाएं (Sign Up)'
                        : 'Sign Up'}
                </button>
              </form>
            )}

            <div className="text-center text-xs text-slate-600">
              {mode === 'login' ? (
                <>
                  {isHi ? 'नए छात्र हैं?' : "Don't have an account?"}{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg('');
                      onNavigate('signup');
                    }}
                    className="font-bold text-[#3B21A8] hover:underline cursor-pointer"
                  >
                    Sign Up
                  </button>
                </>
              ) : (
                <>
                  {isHi ? 'पहले से खाता है?' : 'Already have an account?'}{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg('');
                      onNavigate('login');
                    }}
                    className="font-bold text-[#3B21A8] hover:underline cursor-pointer"
                  >
                    Login
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-400">
              <div className="flex-1 h-px bg-slate-200" />
              <span>or</span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={googleBusy}
                onClick={handleGoogleClick}
                className="w-full py-2.5 px-4 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
              >
                {googleBusy ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#3B21A8]" />
                ) : (
                  <span className="w-5 h-5 rounded-full bg-red-50 text-red-600 font-bold flex items-center justify-center">
                    G
                  </span>
                )}
                {googleBusy
                  ? isHi
                    ? 'Google से लॉगिन हो रहा है...'
                    : 'Signing in with Google...'
                  : isHi
                    ? 'Google से लॉगिन करें (1-Click Real Auth)'
                    : 'Continue with Google'}
              </button>
              {!whatsappMode && (
                <button
                  type="button"
                  onClick={() => {
                    setWhatsappMode(true);
                    setErrorMsg('');
                  }}
                  className="w-full py-2.5 px-4 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-600" />
                  {isHi ? 'WhatsApp / मोबाइल नंबर से लॉगिन' : 'Continue with WhatsApp / Mobile'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
