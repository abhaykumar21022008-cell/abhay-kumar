import React, { useState } from 'react';
import { Bell, BellRing, Send, Users } from 'lucide-react';
import { ASSETS } from '../data/academyData';
import { LanguageMode, LiveSession } from '../types/academy';
import { getYouTubeEmbedUrl } from '../utils/videoEmbed';

interface LiveClassesPageProps {
  lang: LanguageMode;
  liveSessions: LiveSession[];
  onToggleReminder: (id: string) => void;
}

export const LiveClassesPage: React.FC<LiveClassesPageProps> = ({
  lang,
  liveSessions,
  onToggleReminder,
}) => {
  const isHi = lang === 'hi';
  const activeLive = liveSessions.find((s) => s.status === 'live') || liveSessions[0];
  const activeStreamEmbed = getYouTubeEmbedUrl(activeLive?.streamUrl);
  const [rightTab, setRightTab] = useState<'chat' | 'info'>('chat');
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    { sender: 'Rohit Kumar', text: 'सर बहुत अच्छा समझा रहे हैं।', color: 'bg-sky-100 text-sky-800' },
    { sender: 'Pooja Singh', text: 'अगले क्लास कब होगा?', color: 'bg-rose-100 text-rose-800' },
    { sender: 'Aman Verma', text: 'PDF मिल जाएगी?', color: 'bg-emerald-100 text-emerald-800' },
  ]);

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setMessages((prev) => [
      ...prev,
      { sender: 'Abhay Kumar', text: chatInput.trim(), color: 'bg-indigo-100 text-indigo-800' },
    ]);
    setChatInput('');
  };

  return (
    <div className="space-y-6">
      {activeLive && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Live Stream Player */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-indigo-100 shadow-xs overflow-hidden">
            <div className="relative aspect-video bg-slate-950">
              {activeStreamEmbed ? (
                <iframe
                  src={activeStreamEmbed}
                  title={activeLive.titleEn}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : activeLive.streamUrl ? (
                <video
                  src={activeLive.streamUrl}
                  poster={ASSETS.classroom}
                  controls
                  className="w-full h-full object-contain bg-black"
                />
              ) : (
                <>
                  <img
                    src={ASSETS.classroom}
                    alt={activeLive.titleEn}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-slate-950/35 p-4 flex flex-col justify-between text-white">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-600 text-[11px] font-bold tracking-wide">
                        ● LIVE
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900/75 text-xs font-mono tabular-nums">
                        <Users className="w-3.5 h-3.5" />
                        {activeLive.viewersCount || 486}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs text-amber-300 font-semibold">
                        {activeLive.examCategory} · {activeLive.instructor}
                      </p>
                      <h1 className="text-base sm:text-lg font-bold mt-0.5">
                        {isHi ? activeLive.titleHi : activeLive.titleEn}
                      </h1>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="p-4 flex items-center justify-between text-xs text-slate-600 border-t border-slate-100">
              <span className="font-semibold text-slate-900">
                {isHi ? activeLive.titleHi : activeLive.titleEn}
              </span>
              <span className="font-mono tabular-nums">{activeLive.timeSlot}</span>
            </div>
          </div>

          {/* Live Chat / Class Info Panel */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-indigo-100 shadow-xs flex flex-col h-[410px] overflow-hidden">
            <div className="grid grid-cols-2 border-b border-slate-200">
              <button
                type="button"
                onClick={() => setRightTab('chat')}
                className={`py-3 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                  rightTab === 'chat'
                    ? 'border-[#3B21A8] text-[#3B21A8]'
                    : 'border-transparent text-slate-500'
                }`}
              >
                Live Chat
              </button>
              <button
                type="button"
                onClick={() => setRightTab('info')}
                className={`py-3 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                  rightTab === 'info'
                    ? 'border-[#3B21A8] text-[#3B21A8]'
                    : 'border-transparent text-slate-500'
                }`}
              >
                Class Info
              </button>
            </div>

            {rightTab === 'chat' ? (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {messages.map((m, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs">
                      <span
                        className={`w-7 h-7 rounded-full ${m.color} font-bold flex items-center justify-center shrink-0`}
                      >
                        {m.sender.charAt(0)}
                      </span>
                      <div className="pt-1">
                        <span className="font-bold text-slate-900">{m.sender} : </span>
                        <span className="text-slate-700">{m.text}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendChat} className="p-3 border-t border-slate-200 flex items-center gap-2 bg-slate-50">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-full focus:outline-none focus:border-[#3B21A8]"
                  />
                  <button
                    type="submit"
                    className="w-9 h-9 rounded-full bg-gradient-to-r from-[#28157A] to-[#4C2CE0] text-white flex items-center justify-center shrink-0 cursor-pointer"
                    aria-label="Send message"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </>
            ) : (
              <div className="p-5 space-y-3 text-xs text-slate-700">
                <p className="font-bold text-sm text-slate-900">
                  {isHi ? activeLive.titleHi : activeLive.titleEn}
                </p>
                <p>Faculty: {activeLive.instructor}</p>
                <p>Subject: {activeLive.subject}</p>
                <p>Schedule: {activeLive.timeSlot}</p>
                <p className="text-slate-500 leading-relaxed pt-2 border-t border-slate-100">
                  PDF notes and recorded replay of this live class will be automatically added to Notes & Online Classes right after the session ends.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Upcoming Schedule Cards */}
      <section className="bg-white rounded-2xl border border-indigo-100 shadow-xs p-5">
        <h2 className="text-base font-bold text-slate-900 mb-4">
          {isHi ? 'आगामी लाइव क्लासेज शेड्यूल' : 'Upcoming Live Classes'}
        </h2>
        <div className="divide-y divide-slate-100">
          {liveSessions.map((session) => (
            <div key={session.id} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 tabular-nums">
                  {session.examCategory} · {session.dateLabel} · {session.timeSlot}
                </p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">
                  {isHi ? session.titleHi : session.titleEn}
                </p>
                <p className="text-xs text-slate-500">{session.instructor}</p>
              </div>
              <button
                type="button"
                onClick={() => onToggleReminder(session.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl border whitespace-nowrap shrink-0 cursor-pointer ${
                  session.reminderSet
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-indigo-50 text-[#3B21A8] border-indigo-200'
                }`}
              >
                {session.reminderSet ? <BellRing className="w-3.5 h-3.5" /> : <Bell className="w-3.5 h-3.5" />}
                {session.reminderSet ? 'Reminded' : 'Notify Me'}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
