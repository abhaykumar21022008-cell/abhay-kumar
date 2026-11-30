import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, MessageCircle, Phone, User } from 'lucide-react';
import { GyanDharaLogo } from '../components/GyanDharaLogo';
import { LanguageMode, PageRoute, UserRole } from '../types/academy';

interface AuthPagesProps {
  mode: 'login' | 'signup';
  lang: LanguageMode;
  onNavigate: (route: PageRoute) => void;
  onAuthSuccess: (role: UserRole, name?: string, email?: string) => void;
}

export const AuthPages: React.FC<AuthPagesProps> = ({ mode, lang, onNavigate, onAuthSuccess }) => {
  const isHi = lang === 'hi';
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [email, setEmail] = useState('abhay.kumar@gyandhara.in');
  const [password, setPassword] = useState('GyanDhara@2026');
  const [showPass, setShowPass] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (mode === 'signup') {
      if (!fullName.trim() || !email.trim() || !phone.trim() || password.length < 6) {
        setErrorMsg(
          isHi
            ? 'कृपया नाम, ईमेल, मोबाइल नंबर और कम से कम 6 अक्षरों का पासवर्ड दर्ज करें।'
            : 'Please enter name, email, mobile number, and password (min 6 characters).'
        );
        return;
      }
      onAuthSuccess(selectedRole, fullName.trim(), email.trim());
      return;
    }

    if (!email.trim() || !password.trim()) {
      setErrorMsg(isHi ? 'मोबाइल/ईमेल और पासवर्ड आवश्यक है।' : 'Mobile/Email and password are required.');
      return;
    }

    onAuthSuccess(selectedRole);
  };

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
          {/* Curved Royal Indigo Header matching screenshot */}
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
          </div>

          <div className="p-6 sm:p-7 space-y-5">
            {/* Student Login / Teacher Login Toggle (Admin hidden from public) */}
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
                  onClick={() => setSelectedRole(item.role)}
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

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {errorMsg}
              </div>
            )}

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
                      placeholder={isHi ? 'मोबाइल नंबर' : 'Mobile Number'}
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
                  placeholder="Mobile / Email"
                  className="w-full pl-10 pr-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#3B21A8]"
                />
              </div>

              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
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
                className="w-full py-3 text-sm font-bold text-white bg-gradient-to-r from-[#28157A] via-[#3B21A8] to-[#5B21B6] rounded-xl shadow-md hover:opacity-95 transition-opacity cursor-pointer"
              >
                {mode === 'login' ? 'Login' : 'Sign Up'}
              </button>
            </form>

            <div className="text-center text-xs text-slate-600">
              {mode === 'login' ? (
                <>
                  Don&apos;t have an account?{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('signup')}
                    className="font-bold text-[#3B21A8] hover:underline cursor-pointer"
                  >
                    Sign Up
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('login')}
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
                onClick={() => onAuthSuccess(selectedRole)}
                className="w-full py-2.5 px-4 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <span className="w-5 h-5 rounded-full bg-red-50 text-red-600 font-bold flex items-center justify-center">
                  G
                </span>
                Continue with Google
              </button>
              <button
                type="button"
                onClick={() => onAuthSuccess(selectedRole)}
                className="w-full py-2.5 px-4 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                Continue with WhatsApp
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
