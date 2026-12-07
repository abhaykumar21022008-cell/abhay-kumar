import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  ClipboardCheck,
  CreditCard,
  FileText,
  GraduationCap,
  HelpCircle,
  Home,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  PlayCircle,
  Radio,
  Search,
  User,
  Users,
  X,
} from 'lucide-react';
import { AppConfig, LanguageMode, PageRoute, StudentProfile, UserRole } from '../types/academy';
import { GyanDharaLogo } from './GyanDharaLogo';
import { OfflineIndicator, PWAInstallButton } from './PWAInstallButton';

interface PortalLayoutProps {
  currentRoute: PageRoute;
  lang: LanguageMode;
  setLang: (lang: LanguageMode) => void;
  appConfig: AppConfig;
  role: UserRole;
  profile: StudentProfile;
  unreadNotifications: number;
  onNavigate: (route: PageRoute) => void;
  children: React.ReactNode;
}

const DRAWER_GROUPS: {
  labelHi: string;
  labelEn: string;
  items: {
    route: PageRoute;
    hi: string;
    en: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}[] = [
  {
    labelHi: 'मुख्य अध्ययन',
    labelEn: 'Learning',
    items: [
      { route: 'index', hi: 'होम पेज', en: 'Home Page', icon: Home },
      { route: 'dashboard', hi: 'स्टूडेंट डैशबोर्ड', en: 'Student Dashboard', icon: LayoutDashboard },
      { route: 'courses', hi: 'सभी कोर्सेज', en: 'Courses', icon: BookOpen },
      { route: 'classes', hi: 'ऑनलाइन क्लासेज', en: 'Online Classes', icon: PlayCircle },
      { route: 'live', hi: 'लाइव क्लासेज', en: 'Live Classes', icon: Radio },
      { route: 'notes', hi: 'नोट्स एवं PDF', en: 'Notes & PDF', icon: FileText },
    ],
  },
  {
    labelHi: 'परीक्षा व रिपोर्ट',
    labelEn: 'Practice & Analytics',
    items: [
      { route: 'test', hi: 'ऑनलाइन टेस्ट', en: 'Online Test', icon: ClipboardCheck },
      { route: 'quiz', hi: 'डेली क्विज़', en: 'Daily Quiz', icon: GraduationCap },
      { route: 'result', hi: 'रिजल्ट व मार्कशीट', en: 'Result', icon: Award },
      { route: 'progress', hi: 'मेरी प्रगति', en: 'Progress', icon: BarChart3 },
      { route: 'homework', hi: 'होमवर्क व असाइनमेंट', en: 'Homework & Assignment', icon: FileText },
    ],
  },
  {
    labelHi: 'सूचना व सेवाएं',
    labelEn: 'Campus & Account',
    items: [
      { route: 'notice', hi: 'नोटिस बोर्ड', en: 'Notice Board', icon: Megaphone },
      { route: 'search', hi: 'सर्च करें', en: 'Search', icon: Search },
      { route: 'notifications', hi: 'नोटिफिकेशन', en: 'Notification', icon: Bell },
      { route: 'subscription', hi: 'पेमेंट व सब्सक्रिप्शन', en: 'Payment & Subscription', icon: CreditCard },
      { route: 'profile', hi: 'स्टूडेंट प्रोफाइल', en: 'Student Profile', icon: User },
      { route: 'support', hi: 'हेल्प व सपोर्ट', en: 'Help & Support', icon: HelpCircle },
    ],
  },
  {
    labelHi: 'पैनल',
    labelEn: 'Faculty',
    items: [
      { route: 'teacher', hi: 'टीचर पैनल', en: 'Teacher Panel', icon: Users },
    ],
  },
];

const PAGE_TITLES: Record<PageRoute, { hi: string; en: string }> = {
  index: { hi: 'GYAN DHARA', en: 'GYAN DHARA' },
  login: { hi: 'लॉगिन / साइनअप', en: 'Login / Signup' },
  signup: { hi: 'नया पंजीकरण', en: 'Sign Up' },
  dashboard: { hi: 'Student Dashboard', en: 'Student Dashboard' },
  courses: { hi: 'Courses', en: 'Courses' },
  classes: { hi: 'Online Classes', en: 'Online Classes' },
  notes: { hi: 'Notes & PDF', en: 'Notes & PDF' },
  live: { hi: 'Live Classes', en: 'Live Classes' },
  test: { hi: 'Online Test', en: 'Online Test' },
  quiz: { hi: 'Quiz', en: 'Quiz' },
  result: { hi: 'Result', en: 'Result' },
  progress: { hi: 'Progress', en: 'Progress' },
  homework: { hi: 'Homework & Assignment', en: 'Homework & Assignment' },
  notice: { hi: 'Notice Board', en: 'Notice Board' },
  search: { hi: 'Search', en: 'Search' },
  profile: { hi: 'Student Profile', en: 'Student Profile' },
  admin: { hi: 'Admin Panel', en: 'Admin Panel' },
  teacher: { hi: 'Teacher Panel', en: 'Teacher Panel' },
  subscription: { hi: 'Payment & Subscription', en: 'Payment & Subscription' },
  notifications: { hi: 'Notification', en: 'Notification' },
  support: { hi: 'Help & Support', en: 'Help & Support' },
};

export const PortalLayout: React.FC<PortalLayoutProps> = ({
  currentRoute,
  lang,
  setLang,
  appConfig,
  role,
  profile,
  unreadNotifications,
  onNavigate,
  children,
}) => {
  const isHi = lang === 'hi';
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [secretTapCount, setSecretTapCount] = useState(0);

  const handleLogoTap = () => {
    const next = secretTapCount + 1;
    if (next >= 3) {
      setSecretTapCount(0);
      onNavigate('admin');
    } else {
      setSecretTapCount(next);
      setTimeout(() => setSecretTapCount(0), 1200);
      onNavigate('index');
    }
  };

  const bottomTabs: {
    route: PageRoute;
    labelHi: string;
    labelEn: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { route: 'index', labelHi: 'Home', labelEn: 'Home', icon: Home },
    { route: 'courses', labelHi: 'Courses', labelEn: 'Courses', icon: BookOpen },
    { route: 'test', labelHi: 'Test', labelEn: 'Test', icon: ClipboardCheck },
    { route: 'progress', labelHi: 'Progress', labelEn: 'Progress', icon: BarChart3 },
    { route: 'profile', labelHi: 'Profile', labelEn: 'Profile', icon: User },
  ];

  const renderNavContent = (onClose?: () => void) => (
    <div className="flex flex-col h-full bg-white text-slate-900 w-72 border-r border-indigo-100">
      <div className="bg-gradient-to-r from-[#28157A] via-[#3B21A8] to-[#4C2CE0] p-4 text-white flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <GyanDharaLogo size="sm" />
          <div>
            <p className="text-sm font-bold tracking-wide leading-tight">{appConfig.brandName}</p>
            <p className="text-[11px] text-indigo-100">
              {profile.name} · {profile.rollNumber}
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/15 cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {DRAWER_GROUPS.map((group) => (
          <div key={group.labelEn}>
            <p className="px-3 text-[11px] font-semibold text-slate-400 mb-1.5">
              {isHi ? group.labelHi : group.labelEn}
            </p>
            <nav className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = currentRoute === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => {
                      onNavigate(item.route);
                      onClose?.();
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-[#28157A] to-[#4C2CE0] text-white shadow-sm'
                        : 'text-slate-700 hover:bg-indigo-50/80 hover:text-indigo-950'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{isHi ? item.hi : item.en}</span>
                    </span>
                    {item.route === 'notifications' && unreadNotifications > 0 && (
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          active ? 'text-amber-300' : 'text-indigo-700 font-bold'
                        }`}
                      >
                        {unreadNotifications}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      <div className="p-3 border-t border-slate-200 shrink-0">
        <PWAInstallButton
          lang={lang}
          appName={appConfig.brandName}
          variant="drawer"
          onAfterClick={onClose}
        />
        <button
          type="button"
          onClick={() => {
            onNavigate('login');
            onClose?.();
          }}
          className="w-full flex items-center justify-between px-3 py-2.5 text-xs font-semibold text-indigo-950 bg-indigo-50 hover:bg-indigo-100 rounded-xl whitespace-nowrap cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <LogOut className="w-4 h-4" />
            {isHi ? 'लॉगिन / रोल बदलें' : 'Switch Account'}
          </span>
          <span className="text-[11px] capitalize text-indigo-700">{role}</span>
        </button>
      </div>
    </div>
  );

  const pageTitle = PAGE_TITLES[currentRoute]?.[lang] || 'GYAN DHARA';

  return (
    <div className="min-h-screen bg-[#F3F4FA] text-slate-900 flex">
      {/* Desktop Left Navigation Sidebar */}
      <aside className="hidden lg:block shrink-0 sticky top-0 h-screen">{renderNavContent()}</aside>

      {/* Mobile Slide-Out Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setDrawerOpen(false)} />
          <div className="relative z-10 h-full">{renderNavContent(() => setDrawerOpen(false))}</div>
        </div>
      )}

      {/* Main Viewport */}
      <div className="flex-1 min-w-0 flex flex-col pb-20 lg:pb-8">
        {/* Royal Indigo Gradient App Header (Compact 56px) */}
        <header className="sticky top-0 z-30 h-14 bg-gradient-to-r from-[#28157A] via-[#3B21A8] to-[#4C2CE0] text-white shadow-md px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl hover:bg-white/15 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={handleLogoTap}
              className="flex items-center gap-2.5 min-w-0 cursor-pointer"
            >
              <GyanDharaLogo size="sm" />
              <div className="text-left truncate">
                <span className="text-base font-bold tracking-tight block leading-tight truncate">
                  {currentRoute === 'index' ? appConfig.brandName : pageTitle}
                </span>
                {currentRoute === 'index' && appConfig.brandSubtitle && (
                  <span className="text-[10px] font-semibold tracking-wider text-amber-300 block leading-none">
                    {appConfig.brandSubtitle}
                  </span>
                )}
              </div>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton lang={lang} appName={appConfig.brandName} variant="header" />

            {/* Language Switch */}
            <div className="inline-flex items-center p-0.5 bg-white/15 rounded-lg border border-white/20">
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`px-2 py-1 text-[11px] font-semibold rounded-md whitespace-nowrap cursor-pointer ${
                  isHi ? 'bg-white text-indigo-950' : 'text-white/90 hover:text-white'
                }`}
              >
                हिं
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-1 text-[11px] font-semibold rounded-md whitespace-nowrap cursor-pointer ${
                  !isHi ? 'bg-white text-indigo-950' : 'text-white/90 hover:text-white'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('search')}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-white/15 cursor-pointer"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              className="relative min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-white/15 cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifications > 0 && (
                <span className="absolute top-1.5 right-1.5 px-1 min-w-[16px] h-4 rounded-full bg-amber-400 text-indigo-950 text-[10px] font-bold font-mono flex items-center justify-center">
                  {unreadNotifications}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Scrollable Page Content */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6">{children}</main>
      </div>

      {/* Mobile Fixed 5-Tab Bottom Navigation Bar (matching screenshot: Home | Courses | Test | Progress | Profile) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 items-center shadow-lg"
      >
        {bottomTabs.map((tab) => {
          const Icon = tab.icon;
          const active = currentRoute === tab.route;
          return (
            <button
              key={tab.route}
              type="button"
              onClick={() => onNavigate(tab.route)}
              className={`h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                active ? 'text-[#3B21A8]' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className={`text-[11px] tracking-tight ${active ? 'font-bold' : 'font-medium'}`}>
                {isHi ? tab.labelHi : tab.labelEn}
              </span>
            </button>
          );
        })}
      </nav>

      <OfflineIndicator lang={lang} />
    </div>
  );
};
