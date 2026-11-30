import React from 'react';
import { Bell, CheckCheck, ChevronRight } from 'lucide-react';
import { LanguageMode, NotificationItem, PageRoute } from '../types/academy';

interface NotificationsPageProps {
  lang: LanguageMode;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onMarkReadAndGo: (id: string, route: PageRoute) => void;
}

export const NotificationsPage: React.FC<NotificationsPageProps> = ({
  lang,
  notifications,
  onMarkAllRead,
  onMarkReadAndGo,
}) => {
  const isHi = lang === 'hi';
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-slate-900">
          {isHi ? 'नोटिफिकेशन' : 'Notifications'}
        </h1>
        <button
          type="button"
          onClick={onMarkAllRead}
          disabled={unreadCount === 0}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#3B21A8] bg-indigo-50 rounded-xl disabled:opacity-40 cursor-pointer"
        >
          <CheckCheck className="w-4 h-4" />
          Mark All Read
        </button>
      </div>

      <div className="space-y-3">
        {notifications.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onMarkReadAndGo(item.id, item.targetRoute)}
            className={`w-full text-left p-4 rounded-2xl border shadow-xs flex items-center justify-between gap-3 transition-colors cursor-pointer ${
              !item.read
                ? 'bg-white border-indigo-200'
                : 'bg-white/80 border-slate-200 opacity-80'
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                <Bell className="w-5 h-5 text-amber-600" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900">
                  {isHi ? item.titleHi : item.titleEn}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {item.category} · {item.timeAgo}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>
        ))}
      </div>
    </div>
  );
};
