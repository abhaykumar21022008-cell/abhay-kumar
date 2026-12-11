import React, { useMemo, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Eye,
  Mail,
  Phone,
  Search,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { ASSETS } from '../data/academyData';
import { LanguageMode, LoginUserRecord } from '../types/academy';

interface AdminLoginUsersManagerProps {
  lang: LanguageMode;
  loginUsers: LoginUserRecord[];
  primaryAdminEmail: string;
  currentAdminUid?: string | null;
  onToggleBlockUser: (user: LoginUserRecord, reason?: string) => Promise<void> | void;
  onDeleteLoginUser: (user: LoginUserRecord) => Promise<void> | void;
  onNotify: (msg: string) => void;
}

function formatLoginDateTime(iso: string, isHi: boolean): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  try {
    return d.toLocaleString(isHi ? 'hi-IN' : 'en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export const AdminLoginUsersManager: React.FC<AdminLoginUsersManagerProps> = ({
  lang,
  loginUsers,
  primaryAdminEmail,
  currentAdminUid,
  onToggleBlockUser,
  onDeleteLoginUser,
  onNotify,
}) => {
  const isHi = lang === 'hi';
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'blocked'>('all');
  const [selectedUser, setSelectedUser] = useState<LoginUserRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [blockingTarget, setBlockingTarget] = useState<LoginUserRecord | null>(null);
  const [blockReason, setBlockReason] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const activeCount = useMemo(
    () => loginUsers.filter((u) => u.status !== 'blocked').length,
    [loginUsers]
  );
  const blockedCount = useMemo(
    () => loginUsers.filter((u) => u.status === 'blocked').length,
    [loginUsers]
  );

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return loginUsers.filter((u) => {
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && u.status !== 'blocked') ||
        (statusFilter === 'blocked' && u.status === 'blocked');
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q) ||
        (u.rollNumber || '').toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        u.loginMethod.toLowerCase().includes(q)
      );
    });
  }, [loginUsers, searchQuery, statusFilter]);

  const isProtectedAdmin = (u: LoginUserRecord) => {
    const emailMatch =
      u.email.trim().toLowerCase() === primaryAdminEmail.trim().toLowerCase();
    const uidMatch = Boolean(currentAdminUid && u.uid && u.uid === currentAdminUid);
    return emailMatch || uidMatch;
  };

  const handleConfirmBlock = async () => {
    if (!blockingTarget) return;
    setBusyId(blockingTarget.id);
    try {
      await onToggleBlockUser(blockingTarget, blockReason.trim() || undefined);
      onNotify(
        isHi
          ? `${blockingTarget.name} को ब्लॉक कर दिया गया है!`
          : `${blockingTarget.name} has been blocked!`
      );
      if (selectedUser?.id === blockingTarget.id) {
        setSelectedUser({
          ...blockingTarget,
          status: 'blocked',
          blockedReason: blockReason.trim() || undefined,
        });
      }
      setBlockingTarget(null);
      setBlockReason('');
    } finally {
      setBusyId(null);
    }
  };

  const handleUnblock = async (u: LoginUserRecord) => {
    setBusyId(u.id);
    try {
      await onToggleBlockUser(u);
      onNotify(
        isHi
          ? `${u.name} को अनब्लॉक कर दिया गया है!`
          : `${u.name} has been unblocked!`
      );
      if (selectedUser?.id === u.id) {
        setSelectedUser({ ...u, status: 'active', blockedReason: undefined });
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (u: LoginUserRecord) => {
    setBusyId(u.id);
    try {
      await onDeleteLoginUser(u);
      onNotify(
        isHi
          ? `${u.name} का लॉगिन खाता हटा दिया गया।`
          : `${u.name} removed from logged-in users.`
      );
      setConfirmDeleteId(null);
      if (selectedUser?.id === u.id) setSelectedUser(null);
    } finally {
      setBusyId(null);
    }
  };

  const methodLabel = (m: LoginUserRecord['loginMethod']) => {
    if (m === 'google') return 'Google';
    if (m === 'whatsapp') return 'WhatsApp / Mobile';
    return isHi ? 'Email / Password' : 'Email / Pass';
  };

  return (
    <div className="space-y-4">
      {/* KPI Strip */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-indigo-100 p-4">
          <p className="text-[11px] font-semibold text-slate-500">
            {isHi ? 'कुल लॉगिन यूजर्स' : 'Total Logged-In Users'}
          </p>
          <p className="text-2xl font-extrabold font-mono tabular-nums text-[#28157A] mt-1">
            {loginUsers.length}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-emerald-200 p-4">
          <p className="text-[11px] font-semibold text-slate-500">
            {isHi ? 'सक्रिय खाते (Active)' : 'Active Users'}
          </p>
          <p className="text-2xl font-extrabold font-mono tabular-nums text-emerald-700 mt-1">
            {activeCount}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-rose-200 p-4">
          <p className="text-[11px] font-semibold text-slate-500">
            {isHi ? 'ब्लॉक किए गए (Blocked)' : 'Blocked Users'}
          </p>
          <p className="text-2xl font-extrabold font-mono tabular-nums text-rose-700 mt-1">
            {blockedCount}
          </p>
        </div>
      </div>

      {/* Inline Block Confirmation Drawer */}
      {blockingTarget && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-rose-900 flex items-center gap-2">
              <Ban className="w-4 h-4 text-rose-600" />
              {isHi
                ? `${blockingTarget.name} को ब्लॉक करें`
                : `Block ${blockingTarget.name}`}
            </h3>
            <button
              type="button"
              onClick={() => {
                setBlockingTarget(null);
                setBlockReason('');
              }}
              className="p-1 text-rose-700 hover:bg-rose-100 rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-rose-800">
            {isHi
              ? 'ब्लॉक करने के बाद यह उपयोगकर्ता लॉगिन या ऐप का उपयोग नहीं कर पाएगा।'
              : 'Once blocked, this user will be signed out and prevented from logging in.'}
          </p>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              placeholder={
                isHi
                  ? 'ब्लॉक करने का कारण लिखें (वैकल्पिक, जैसे: फीस बकाया / अनुशासन)'
                  : 'Reason for blocking (optional)'
              }
              className="flex-1 min-w-[220px] px-3 py-2 text-xs bg-white border border-rose-200 rounded-xl"
            />
            <button
              type="button"
              disabled={busyId === blockingTarget.id}
              onClick={() => void handleConfirmBlock()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl cursor-pointer disabled:opacity-60"
            >
              <Ban className="w-3.5 h-3.5" />
              {isHi ? 'पक्का ब्लॉक करें' : 'Confirm Block'}
            </button>
          </div>
        </div>
      )}

      {/* Logged-In Users Table Card */}
      <div className="bg-white rounded-2xl border border-indigo-200 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-[#3B21A8]" />
              {isHi
                ? `लॉगिन किए गए सभी छात्र व यूजर्स (${filteredUsers.length})`
                : `Logged-In Users & Account Activity (${filteredUsers.length})`}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isHi
                ? 'यहाँ हर लॉगिन करने वाले छात्र/टीचर का नाम, फोटो, ईमेल, मोबाइल, समय दिखता है — आप किसी को भी ब्लॉक या हटा सकते हैं।'
                : 'View full login details, profile photos, contact info, and Block or Delete any account.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isHi ? 'नाम, ईमेल, नंबर खोजें...' : 'Search name, email, phone...'}
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl w-48 sm:w-56"
              />
            </div>
            {(
              [
                { id: 'all', label: isHi ? 'सभी' : 'All' },
                { id: 'active', label: isHi ? 'सक्रिय' : 'Active' },
                { id: 'blocked', label: isHi ? 'ब्लॉक' : 'Blocked' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`px-2.5 py-1.5 text-xs font-bold rounded-lg border cursor-pointer ${
                  statusFilter === f.id
                    ? 'bg-[#28157A] text-white border-[#28157A]'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="p-8 text-center space-y-1">
            <Users className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">
              {isHi ? 'अभी कोई लॉगिन यूजर रिकॉर्ड नहीं मिला' : 'No logged-in user records found yet'}
            </p>
            <p className="text-xs text-slate-500">
              {isHi
                ? 'जैसे ही कोई छात्र या शिक्षक लॉगिन या Sign Up करेगा, उसकी पूरी जानकारी यहाँ दिखेगी।'
                : 'Whenever any student or teacher signs in or signs up, all their details appear here.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500">
                  <th className="py-2.5 px-4">{isHi ? 'छात्र / उपयोगकर्ता' : 'User & Photo'}</th>
                  <th className="py-2.5 px-4">{isHi ? 'ईमेल व मोबाइल' : 'Email & Phone'}</th>
                  <th className="py-2.5 px-4">{isHi ? 'लॉगिन तरीका' : 'Login Info'}</th>
                  <th className="py-2.5 px-4">{isHi ? 'अंतिम लॉगिन' : 'Last Login'}</th>
                  <th className="py-2.5 px-4">{isHi ? 'स्थिति' : 'Status'}</th>
                  <th className="py-2.5 px-4 text-right">{isHi ? 'कार्रवाई (Block / Delete)' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => {
                  const isBlocked = u.status === 'blocked';
                  const protectedAdmin = isProtectedAdmin(u);
                  const isConfirmingDel = confirmDeleteId === u.id;
                  const isBusy = busyId === u.id;
                  return (
                    <tr key={u.id} className={isBlocked ? 'bg-rose-50/40' : ''}>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={u.photoUrl || ASSETS.studentAvatar}
                            alt={u.name}
                            referrerPolicy="no-referrer"
                            className={`w-10 h-10 rounded-full object-cover border-2 shrink-0 ${
                              isBlocked ? 'border-rose-400 grayscale' : 'border-indigo-200'
                            }`}
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 text-xs truncate max-w-[160px]">
                              {u.name}
                            </p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-indigo-50 text-[#3B21A8]">
                                {u.role}
                              </span>
                              {u.rollNumber && (
                                <span className="text-[10px] font-mono text-slate-500">
                                  {u.rollNumber}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-xs">
                        {u.email ? (
                          <p className="text-slate-700 font-medium flex items-center gap-1 truncate max-w-[190px]">
                            <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{u.email}</span>
                          </p>
                        ) : (
                          <p className="text-slate-400">—</p>
                        )}
                        {u.phone && (
                          <p className="text-slate-600 font-mono text-[11px] flex items-center gap-1 mt-0.5">
                            <Phone className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span>{u.phone}</span>
                          </p>
                        )}
                      </td>

                      <td className="py-3 px-4 text-xs">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[11px]">
                          {methodLabel(u.loginMethod)}
                        </span>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {isHi ? `${u.loginCount} बार लॉगिन` : `${u.loginCount} login(s)`}
                        </p>
                      </td>

                      <td className="py-3 px-4 text-xs text-slate-600">
                        <p className="font-medium whitespace-nowrap">
                          {formatLoginDateTime(u.lastLoginAt, isHi)}
                        </p>
                        {u.deviceHint && (
                          <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                            <Smartphone className="w-3 h-3 shrink-0" />
                            <span>{u.deviceHint}</span>
                          </p>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        {isBlocked ? (
                          <div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-100 text-rose-800 whitespace-nowrap">
                              <Ban className="w-3 h-3" />
                              {isHi ? 'Blocked' : 'Blocked'}
                            </span>
                            {u.blockedReason && (
                              <p className="text-[10px] text-rose-700 mt-0.5 max-w-[140px] truncate">
                                {u.blockedReason}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-100 text-emerald-800 whitespace-nowrap">
                            <CheckCircle2 className="w-3 h-3" />
                            {isHi ? 'Active' : 'Active'}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedUser(u)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold text-[#3B21A8] bg-indigo-50 hover:bg-indigo-100 rounded-lg cursor-pointer"
                            title={isHi ? 'पूरी जानकारी देखें' : 'View Full Details'}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            {isHi ? 'देखें' : 'Details'}
                          </button>

                          {protectedAdmin ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg">
                              <ShieldCheck className="w-3 h-3" />
                              Admin
                            </span>
                          ) : (
                            <>
                              {isBlocked ? (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleUnblock(u)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg cursor-pointer disabled:opacity-60"
                                >
                                  <UserCheck className="w-3.5 h-3.5" />
                                  {isHi ? 'अनब्लॉक' : 'Unblock'}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => {
                                    setBlockingTarget(u);
                                    setBlockReason('');
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg cursor-pointer disabled:opacity-60"
                                >
                                  <Ban className="w-3.5 h-3.5" />
                                  {isHi ? 'ब्लॉक' : 'Block'}
                                </button>
                              )}

                              {isConfirmingDel ? (
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => void handleDelete(u)}
                                    className="px-2.5 py-1.5 text-[11px] font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                                  >
                                    {isHi ? 'पक्का हटाएं' : 'Confirm'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="px-2 py-1.5 text-[11px] font-semibold text-slate-600 bg-slate-100 rounded-lg cursor-pointer"
                                  >
                                    {isHi ? 'रद्द' : 'No'}
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => setConfirmDeleteId(u.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg cursor-pointer disabled:opacity-60"
                                  title={isHi ? 'खाता हटाएं' : 'Delete User'}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  {isHi ? 'हटाएं' : 'Delete'}
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Full Details Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
            onClick={() => setSelectedUser(null)}
          />
          <div className="relative z-10 w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl border border-indigo-100">
            <div className="bg-gradient-to-r from-[#28157A] to-[#4C2CE0] p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={selectedUser.photoUrl || ASSETS.studentAvatar}
                  alt={selectedUser.name}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-md shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="font-bold text-base truncate">{selectedUser.name}</h3>
                  <p className="text-xs text-indigo-100 capitalize">
                    {selectedUser.role} · {methodLabel(selectedUser.loginMethod)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] font-semibold text-slate-400">
                    {isHi ? 'ईमेल (Email)' : 'Email'}
                  </p>
                  <p className="font-bold text-slate-800 break-all mt-0.5">
                    {selectedUser.email || '—'}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] font-semibold text-slate-400">
                    {isHi ? 'मोबाइल नंबर' : 'Mobile'}
                  </p>
                  <p className="font-mono font-bold text-slate-800 mt-0.5">
                    {selectedUser.phone || '—'}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] font-semibold text-slate-400">
                    {isHi ? 'रोल नंबर / ID' : 'Roll ID'}
                  </p>
                  <p className="font-mono font-bold text-[#3B21A8] mt-0.5">
                    {selectedUser.rollNumber || selectedUser.id}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] font-semibold text-slate-400">
                    {isHi ? 'बैच / कक्षा' : 'Batch'}
                  </p>
                  <p className="font-bold text-slate-800 mt-0.5">
                    {selectedUser.batch || '—'}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] font-semibold text-slate-400">
                    {isHi ? 'पहला लॉगिन' : 'First Login'}
                  </p>
                  <p className="font-semibold text-slate-700 mt-0.5">
                    {formatLoginDateTime(selectedUser.firstLoginAt, isHi)}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] font-semibold text-slate-400">
                    {isHi ? 'अंतिम लॉगिन' : 'Last Login'}
                  </p>
                  <p className="font-semibold text-slate-700 mt-0.5">
                    {formatLoginDateTime(selectedUser.lastLoginAt, isHi)}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] font-semibold text-slate-400">
                    {isHi ? 'कुल लॉगिन बार' : 'Login Count'}
                  </p>
                  <p className="font-mono font-bold text-slate-800 mt-0.5">
                    {selectedUser.loginCount}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] font-semibold text-slate-400">
                    {isHi ? 'डिवाइस / ब्राउज़र' : 'Device'}
                  </p>
                  <p className="font-semibold text-slate-700 mt-0.5">
                    {selectedUser.deviceHint || 'Web Browser'}
                  </p>
                </div>
              </div>

              {selectedUser.uid && (
                <div className="p-2.5 rounded-xl bg-indigo-50/60 border border-indigo-100">
                  <p className="text-[10px] font-semibold text-slate-500">Firebase UID</p>
                  <p className="font-mono text-[11px] text-[#28157A] break-all">
                    {selectedUser.uid}
                  </p>
                </div>
              )}

              {selectedUser.status === 'blocked' && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">
                      {isHi ? 'यह खाता ब्लॉक किया गया है' : 'This account is blocked'}
                    </p>
                    {selectedUser.blockedReason && (
                      <p className="text-[11px] mt-0.5">{selectedUser.blockedReason}</p>
                    )}
                  </div>
                </div>
              )}

              {!isProtectedAdmin(selectedUser) && (
                <div className="pt-2 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100">
                  {selectedUser.status === 'blocked' ? (
                    <button
                      type="button"
                      onClick={() => void handleUnblock(selectedUser)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl cursor-pointer"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      {isHi ? 'अनब्लॉक करें' : 'Unblock User'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setBlockingTarget(selectedUser);
                        setBlockReason('');
                        setSelectedUser(null);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-amber-950 bg-amber-300 hover:bg-amber-400 rounded-xl cursor-pointer"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      {isHi ? 'ब्लॉक करें' : 'Block User'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleDelete(selectedUser)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {isHi ? 'खाता हटाएं' : 'Delete User'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
