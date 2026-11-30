import React, { useState } from 'react';
import { Check, CheckCircle2, CreditCard, Crown, Download, Lock, Receipt } from 'lucide-react';
import { PaymentReceiptModal } from '../components/PaymentReceiptModal';
import {
  AppConfig,
  Course,
  LanguageMode,
  PageRoute,
  PaymentRecord,
  StudentProfile,
} from '../types/academy';
import { downloadPaymentReceipt } from '../utils/paymentReceipt';

interface SubscriptionPageProps {
  lang: LanguageMode;
  appConfig?: AppConfig;
  profile: StudentProfile;
  courses: Course[];
  payments: PaymentRecord[];
  selectedCourseId: string;
  onSelectCourse: (id: string) => void;
  onEnrollCourse: (id: string) => void;
  onRecordPayment: (record: PaymentRecord) => void;
  onNavigate: (route: PageRoute) => void;
}

export const SubscriptionPage: React.FC<SubscriptionPageProps> = ({
  lang,
  appConfig,
  profile,
  courses,
  payments,
  selectedCourseId,
  onSelectCourse,
  onEnrollCourse,
  onRecordPayment,
  onNavigate,
}) => {
  const isHi = lang === 'hi';
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'Netbanking'>('UPI');
  const [upiId, setUpiId] = useState('abhay.kumar@okaxis');
  const [cardLast4, setCardLast4] = useState('4821');
  const [bankName, setBankName] = useState('State Bank of India (SBI)');
  const [paidRecord, setPaidRecord] = useState<PaymentRecord | null>(null);
  const [activeReceipt, setActiveReceipt] = useState<PaymentRecord | null>(null);

  const selectedCourse =
    courses.find((c) => c.id === selectedCourseId) ||
    courses.find((c) => !c.enrolled) ||
    courses[0];

  const fallbackPrice = (appConfig?.premiumPlanPrice ?? 1999).toLocaleString('en-IN');

  const studentPayments = payments.filter(
    (p) =>
      p.rollNumber.toLowerCase() === profile.rollNumber.toLowerCase() ||
      p.studentName.toLowerCase() === profile.name.toLowerCase()
  );

  const totalPaid = studentPayments
    .filter((p) => p.status === 'Paid')
    .reduce((sum, p) => sum + p.amountInr, 0);

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;

    const now = new Date();
    const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    const randDigits = Math.floor(1000 + Math.random() * 9000);
    const formattedDate = now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const formattedTime = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const accountHint =
      paymentMethod === 'UPI'
        ? upiId.trim() || 'UPI Verified'
        : paymentMethod === 'Card'
          ? `Card •••• ${(cardLast4 || '4821').slice(-4)}`
          : bankName;

    const newRecord: PaymentRecord = {
      id: `pay-${Date.now()}`,
      transactionId: `TXN-GD-${datePart}-${randDigits}`,
      receiptNo: `GD-REC-${Math.floor(1050 + Math.random() * 8900)}`,
      studentName: profile.name,
      rollNumber: profile.rollNumber,
      studentPhone: profile.phone,
      courseId: selectedCourse.id,
      courseTitle: isHi ? selectedCourse.titleHi : selectedCourse.titleEn,
      examCategory: selectedCourse.examCategory,
      amountInr: selectedCourse.feeInr,
      paymentMethod,
      paymentAccountHint: accountHint,
      paidAt: `${formattedDate}, ${formattedTime}`,
      status: 'Paid',
      notes: `${selectedCourse.duration} · Online Course Enrollment`,
    };

    onEnrollCourse(selectedCourse.id);
    onRecordPayment(newRecord);
    setPaidRecord(newRecord);
    setCheckoutOpen(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Premium Plan Card */}
      <div className="bg-white rounded-2xl border border-indigo-100 shadow-xs p-6 sm:p-8 text-center">
        <div className="w-14 h-14 rounded-2xl bg-amber-100 flex items-center justify-center mx-auto mb-3">
          <Crown className="w-8 h-8 text-amber-500" />
        </div>
        <h1 className="text-xl font-extrabold text-slate-900">
          {isHi ? 'कोर्स पेमेंट एवं सब्सक्रिप्शन' : 'Course Payment & Subscription'}
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          {selectedCourse
            ? `${isHi ? selectedCourse.titleHi : selectedCourse.titleEn} · ₹${selectedCourse.feeInr.toLocaleString('en-IN')} (All-Pass ₹${fallbackPrice})`
            : `All Batches Pass · ₹${fallbackPrice}`}
        </p>

        <ul className="max-w-xs mx-auto text-left space-y-3 my-6 text-sm font-medium text-slate-800">
          {[
            'All Courses Access',
            'Live & Recorded Classes',
            'Notes, PDF & Test',
            'Instant Official Fee Receipt',
          ].map((feat) => (
            <li key={feat} className="flex items-center gap-3">
              <Check className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>

        {paidRecord ? (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-bold flex flex-col items-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
            <span>
              {isHi
                ? `पेमेंट सफल! रसीद नं. ${paidRecord.receiptNo} जनरेट हो गई।`
                : `Payment Successful! Receipt ${paidRecord.receiptNo} generated.`}
            </span>
            <p className="text-xs font-mono text-emerald-800">
              {paidRecord.transactionId} · ₹{paidRecord.amountInr.toLocaleString('en-IN')}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
              <button
                type="button"
                onClick={() => setActiveReceipt(paidRecord)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#28157A] rounded-xl cursor-pointer whitespace-nowrap"
              >
                <Receipt className="w-3.5 h-3.5" />
                {isHi ? 'रसीद देखें' : 'View Receipt'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('classes')}
                className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 rounded-xl cursor-pointer whitespace-nowrap"
              >
                {isHi ? 'क्लास शुरू करें' : 'Start Learning'}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setCheckoutOpen(true)}
            className="w-full max-w-sm py-3.5 px-6 text-sm font-bold text-white bg-gradient-to-r from-[#28157A] via-[#3B21A8] to-[#5B21B6] rounded-xl shadow-md hover:opacity-95 cursor-pointer"
          >
            {selectedCourse
              ? `${isHi ? 'पेमेंट करें' : 'Pay'} ₹${selectedCourse.feeInr.toLocaleString('en-IN')} · Subscribe Now`
              : 'Subscribe Now'}
          </button>
        )}
      </div>

      {/* Course Selector */}
      <div className="bg-white rounded-2xl border border-indigo-100 shadow-xs p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900">
          {isHi ? 'कोर्स / बैच चुनें (Select Batch)' : 'Select Batch / Plan'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {courses.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                onSelectCourse(c.id);
                setPaidRecord(null);
              }}
              className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                c.id === selectedCourse?.id
                  ? 'bg-indigo-50/70 border-[#3B21A8]'
                  : 'bg-white border-slate-200 hover:border-indigo-300'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#3B21A8]">
                  {c.examCategory}
                  {c.enrolled ? ' · Enrolled' : ''}
                </span>
                <span className="font-mono font-bold tabular-nums text-slate-900">
                  ₹{c.feeInr.toLocaleString('en-IN')}
                </span>
              </div>
              <p className="text-xs font-bold text-slate-900 mt-1 truncate">
                {isHi ? c.titleHi : c.titleEn}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Checkout Drawer */}
      {checkoutOpen && selectedCourse && (
        <form
          onSubmit={handleConfirmPayment}
          className="bg-white rounded-2xl border border-indigo-200 shadow-md p-6 space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {isHi ? 'ऑनलाइन पेमेंट पूरा करें' : 'Complete Payment'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {isHi ? selectedCourse.titleHi : selectedCourse.titleEn}
              </p>
            </div>
            <span className="text-lg font-mono font-extrabold tabular-nums text-[#3B21A8]">
              ₹{selectedCourse.feeInr.toLocaleString('en-IN')}
            </span>
          </div>

          {appConfig?.upiId && (
            <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-100 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold">
                {isHi ? 'कोचिंग ऑफिशियल UPI ID:' : 'Coaching Official UPI ID:'}
              </span>
              <span className="font-mono font-bold text-[#28157A]">{appConfig.upiId}</span>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            {(['UPI', 'Card', 'Netbanking'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setPaymentMethod(m)}
                className={`py-2 text-xs font-bold rounded-xl border cursor-pointer ${
                  paymentMethod === m
                    ? 'bg-[#3B21A8] text-white border-[#3B21A8]'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {paymentMethod === 'UPI' && (
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder={isHi ? 'अपनी UPI ID डालें (जैसे name@okaxis)' : 'Enter your UPI ID'}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl font-mono"
            />
          )}

          {paymentMethod === 'Card' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                defaultValue={profile.name}
                placeholder="Cardholder Name"
                className="px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
              <input
                type="text"
                maxLength={4}
                value={cardLast4}
                onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, ''))}
                placeholder="Card Last 4 Digits (e.g. 4821)"
                className="px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl font-mono"
              />
            </div>
          )}

          {paymentMethod === 'Netbanking' && (
            <select
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            >
              <option value="State Bank of India (SBI)">State Bank of India (SBI)</option>
              <option value="HDFC Bank">HDFC Bank</option>
              <option value="ICICI Bank">ICICI Bank</option>
              <option value="Punjab National Bank (PNB)">Punjab National Bank (PNB)</option>
              <option value="Axis Bank">Axis Bank</option>
            </select>
          )}

          <button
            type="submit"
            className="w-full py-3 text-xs font-bold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            {isHi
              ? `₹${selectedCourse.feeInr.toLocaleString('en-IN')} पेमेंट कन्फर्म करें`
              : `Pay ₹${selectedCourse.feeInr.toLocaleString('en-IN')} & Activate`}
          </button>
        </form>
      )}

      {/* Student Payment History & Official Receipts */}
      <section className="bg-white rounded-2xl border border-indigo-100 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-[#3B21A8] flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {isHi
                  ? `मेरे कोर्स पेमेंट का विवरण व रसीदें (${studentPayments.length})`
                  : `My Payment History & Receipts (${studentPayments.length})`}
              </h2>
              <p className="text-xs text-slate-500">
                {profile.name} · {profile.rollNumber}
              </p>
            </div>
          </div>

          <div className="px-3.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 font-mono tabular-nums">
            {isHi ? 'कुल भुगतान:' : 'Total Paid:'} ₹{totalPaid.toLocaleString('en-IN')}
          </div>
        </div>

        {studentPayments.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            {isHi
              ? 'अभी तक कोई कोर्स पेमेंट दर्ज नहीं है। ऊपर से बैच चुनकर पेमेंट करें।'
              : 'No course payments recorded yet.'}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {studentPayments.map((rec) => (
              <div
                key={rec.id}
                className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-[#28157A]">
                      {rec.receiptNo}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">
                      {rec.transactionId}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-md whitespace-nowrap ${
                        rec.status === 'Paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : rec.status === 'Pending'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {rec.status}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900">{rec.courseTitle}</p>
                  <p className="text-xs text-slate-500">
                    {rec.paidAt} · {rec.paymentMethod}
                    {rec.paymentAccountHint ? ` (${rec.paymentAccountHint})` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-base font-mono font-extrabold tabular-nums text-slate-900">
                    ₹{rec.amountInr.toLocaleString('en-IN')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveReceipt(rec)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-[#3B21A8] bg-indigo-50 hover:bg-indigo-100 rounded-xl cursor-pointer whitespace-nowrap"
                  >
                    <Receipt className="w-3.5 h-3.5" />
                    {isHi ? 'रसीद' : 'Receipt'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadPaymentReceipt(
                        rec,
                        appConfig?.brandName,
                        appConfig?.helplinePhone
                      )
                    }
                    aria-label="Download receipt"
                    className="p-2 text-slate-600 hover:text-[#28157A] bg-slate-100 hover:bg-indigo-50 rounded-xl cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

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
