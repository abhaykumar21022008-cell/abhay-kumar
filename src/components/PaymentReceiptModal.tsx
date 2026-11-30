import React from 'react';
import { CheckCircle2, Clock, Download, Receipt, RotateCcw, X } from 'lucide-react';
import { LanguageMode, PaymentRecord } from '../types/academy';
import { downloadPaymentReceipt } from '../utils/paymentReceipt';

interface PaymentReceiptModalProps {
  lang: LanguageMode;
  record: PaymentRecord | null;
  brandName?: string;
  helplinePhone?: string;
  onClose: () => void;
}

export const PaymentReceiptModal: React.FC<PaymentReceiptModalProps> = ({
  lang,
  record,
  brandName = 'GYAN DHARA',
  helplinePhone = '+91 91234 56789',
  onClose,
}) => {
  if (!record) return null;
  const isHi = lang === 'hi';

  const statusMeta =
    record.status === 'Paid'
      ? {
          bg: 'bg-emerald-100 text-emerald-800',
          icon: CheckCircle2,
          labelHi: 'भुगतान सफल (Paid)',
          labelEn: 'Paid',
        }
      : record.status === 'Pending'
        ? {
            bg: 'bg-amber-100 text-amber-800',
            icon: Clock,
            labelHi: 'पेंडिंग (Pending)',
            labelEn: 'Pending',
          }
        : {
            bg: 'bg-slate-100 text-slate-700',
            icon: RotateCcw,
            labelHi: 'रिफंडेड (Refunded)',
            labelEn: 'Refunded',
          };

  const StatusIcon = statusMeta.icon;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-indigo-100">
        {/* Royal Indigo Receipt Header */}
        <div className="bg-gradient-to-r from-[#1E1470] via-[#28157A] to-[#4C2CE0] text-white p-5 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Receipt className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <p className="text-[11px] font-bold tracking-wider uppercase text-amber-300">
                {brandName}
              </p>
              <h2 className="text-base font-extrabold">
                {isHi ? 'कोर्स फीस भुगतान रसीद' : 'Course Fee Payment Receipt'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Receipt Body */}
        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <p className="text-[11px] font-semibold text-slate-500">
                {isHi ? 'रसीद संख्या (Receipt No.)' : 'Receipt Number'}
              </p>
              <p className="text-sm font-mono font-extrabold text-[#28157A]">{record.receiptNo}</p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap ${statusMeta.bg}`}
            >
              <StatusIcon className="w-3.5 h-3.5" />
              {isHi ? statusMeta.labelHi : statusMeta.labelEn}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-slate-500 font-semibold">{isHi ? 'छात्र का नाम' : 'Student Name'}</p>
              <p className="font-bold text-slate-900 mt-0.5">{record.studentName}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-slate-500 font-semibold">{isHi ? 'रोल / छात्र ID' : 'Student ID'}</p>
              <p className="font-mono font-bold text-slate-900 mt-0.5">{record.rollNumber}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-slate-500 font-semibold">{isHi ? 'ट्रांजेक्शन ID' : 'Transaction ID'}</p>
              <p className="font-mono font-bold text-slate-900 mt-0.5 break-all">
                {record.transactionId}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-slate-500 font-semibold">{isHi ? 'दिनांक व समय' : 'Date & Time'}</p>
              <p className="font-bold text-slate-900 mt-0.5">{record.paidAt}</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-100 space-y-2">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold text-[#3B21A8] uppercase">
                  {record.examCategory}
                </p>
                <p className="text-sm font-bold text-slate-900">{record.courseTitle}</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {record.paymentMethod}
                  {record.paymentAccountHint ? ` · ${record.paymentAccountHint}` : ''}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[11px] font-semibold text-slate-500">
                  {isHi ? 'कुल राशि' : 'Amount'}
                </p>
                <p className="text-xl font-extrabold font-mono tabular-nums text-[#28157A]">
                  ₹{record.amountInr.toLocaleString('en-IN')}
                </p>
              </div>
            </div>
            {record.notes && (
              <p className="text-[11px] text-slate-600 pt-2 border-t border-indigo-100">
                {record.notes}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-[11px] text-slate-500">
              {isHi ? 'हेल्पलाइन:' : 'Helpline:'} <span className="font-semibold">{helplinePhone}</span>
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => downloadPaymentReceipt(record, brandName, helplinePhone)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl hover:opacity-95 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                {isHi ? 'रसीद डाउनलोड करें' : 'Download Receipt'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer whitespace-nowrap"
              >
                {isHi ? 'बंद करें' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
