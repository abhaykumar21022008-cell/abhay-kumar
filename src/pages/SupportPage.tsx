import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, MessageCircle, PhoneCall, Send, Ticket } from 'lucide-react';
import { AppConfig, LanguageMode, SupportTicket } from '../types/academy';

interface SupportPageProps {
  lang: LanguageMode;
  appConfig: AppConfig;
  tickets: SupportTicket[];
  onCreateTicket: (ticket: SupportTicket) => void;
}

export const SupportPage: React.FC<SupportPageProps> = ({ lang, appConfig, tickets, onCreateTicket }) => {
  const isHi = lang === 'hi';
  const [activeSection, setActiveSection] = useState<'faq' | 'contact' | 'ticket'>('ticket');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    onCreateTicket({
      id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
      subject: subject.trim(),
      category: 'General Help',
      message: message.trim(),
      createdAt: '28 Nov 2026',
      status: 'Open',
    });
    setSubject('');
    setMessage('');
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* 4 Support Option Cards matching screenshot: FAQs, Contact Us, WhatsApp Support, Raise a Ticket */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() => setActiveSection('faq')}
          className={`w-full text-left p-4 rounded-2xl border flex items-center gap-3.5 cursor-pointer ${
            activeSection === 'faq' ? 'bg-indigo-50/70 border-[#3B21A8]' : 'bg-white border-indigo-100/80'
          }`}
        >
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
            <HelpCircle className="w-5 h-5 text-amber-600" />
          </div>
          <span className="text-sm font-bold text-slate-900">FAQs (सामान्य प्रश्न)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('contact')}
          className={`w-full text-left p-4 rounded-2xl border flex items-center gap-3.5 cursor-pointer ${
            activeSection === 'contact' ? 'bg-indigo-50/70 border-[#3B21A8]' : 'bg-white border-indigo-100/80'
          }`}
        >
          <div className="w-10 h-10 rounded-xl bg-sky-100 flex items-center justify-center shrink-0">
            <PhoneCall className="w-5 h-5 text-sky-600" />
          </div>
          <span className="text-sm font-bold text-slate-900">Contact Us ({appConfig.helplinePhone})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('contact')}
          className="w-full text-left p-4 rounded-2xl border bg-white border-indigo-100/80 hover:border-emerald-300 flex items-center gap-3.5 cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
            <MessageCircle className="w-5 h-5 text-emerald-600" />
          </div>
          <span className="text-sm font-bold text-slate-900">WhatsApp Support ({appConfig.whatsappNumber})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('ticket')}
          className={`w-full text-left p-4 rounded-2xl border flex items-center gap-3.5 cursor-pointer ${
            activeSection === 'ticket' ? 'bg-indigo-50/70 border-[#3B21A8]' : 'bg-white border-indigo-100/80'
          }`}
        >
          <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center shrink-0">
            <Ticket className="w-5 h-5 text-[#3B21A8]" />
          </div>
          <span className="text-sm font-bold text-slate-900">Raise a Ticket</span>
        </button>
      </div>

      {activeSection === 'faq' && (
        <div className="bg-white rounded-2xl border border-indigo-100 shadow-xs p-5 space-y-3 text-sm">
          <h2 className="font-bold text-slate-900">Frequently Asked Questions</h2>
          <div className="border-t border-slate-100 pt-3">
            <p className="font-semibold text-slate-900">1. क्या लाइव क्लास बाद में रिकॉर्डेड रूप में उपलब्ध रहेगी?</p>
            <p className="text-xs text-slate-600 mt-1">हाँ, प्रत्येक लाइव क्लास समाप्त होने के 15 मिनट बाद Online Classes सेक्शन में जुड़ जाती है।</p>
          </div>
          <div className="border-t border-slate-100 pt-3">
            <p className="font-semibold text-slate-900">2. PDF नोट्स कैसे डाउनलोड करें?</p>
            <p className="text-xs text-slate-600 mt-1">Notes &amp; PDF पेज पर किसी भी नोट के सामने डाउनलोड आइकन पर क्लिक करें।</p>
          </div>
        </div>
      )}

      {activeSection === 'contact' && (
        <div className="bg-white rounded-2xl border border-indigo-100 shadow-xs p-5 space-y-2 text-sm">
          <h2 className="font-bold text-slate-900">{appConfig.brandName} Student Helpline</h2>
          <p className="text-xs text-slate-600">Helpline: <span className="font-mono font-bold text-slate-900">{appConfig.helplinePhone}</span></p>
          <p className="text-xs text-slate-600">WhatsApp Desk: <span className="font-mono font-bold text-emerald-700">{appConfig.whatsappNumber}</span></p>
          <p className="text-xs text-slate-600">Email: {appConfig.supportEmail} · Mon–Sat (09 AM – 07 PM)</p>
        </div>
      )}

      {activeSection === 'ticket' && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-indigo-100 shadow-xs p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-900">
            {isHi ? 'नया सहायता टिकट दर्ज करें' : 'Raise a Support Ticket'}
          </h2>
          {submitted && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Ticket submitted! Our team will respond shortly.
            </div>
          )}
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Issue Subject"
            className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
          />
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your question..."
            className="w-full p-3.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Submit Ticket
          </button>

          {tickets.length > 0 && (
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <p className="text-xs font-bold text-slate-500">Recent Tickets</p>
              {tickets.map((t) => (
                <div key={t.id} className="text-xs flex justify-between text-slate-700">
                  <span>{t.id} · {t.subject}</span>
                  <span className="font-bold text-emerald-700">{t.status}</span>
                </div>
              ))}
            </div>
          )}
        </form>
      )}
    </div>
  );
};
