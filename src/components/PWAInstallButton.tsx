import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  Share2,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { getShareableAppUrl, useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { LanguageMode } from '../types/academy';
import { GyanDharaLogo } from './GyanDharaLogo';

interface PWAInstallButtonProps {
  lang: LanguageMode;
  appName?: string;
  variant?: 'header' | 'drawer';
  onAfterClick?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  lang,
  appName = 'GYAN DHARA',
  variant = 'header',
  onAfterClick,
}) => {
  const isHi = lang === 'hi';
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [modalOpen, setModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareUrl = getShareableAppUrl();
  const shareText = isHi
    ? `${appName} कोचिंग ऐप डाउनलोड करें! लाइव क्लास, PDF नोट्स, डेली क्विज़ और बोर्ड रिजल्ट अपने फोन में इंस्टॉल करें:\n${shareUrl}`
    : `Download the ${appName} Coaching App! Access Live Classes, PDF Notes, Daily Quiz & Board Results directly on your phone:\n${shareUrl}`;

  const handleTrigger = async () => {
    onAfterClick?.();
    if (isInstallable && !isInstalled) {
      const accepted = await install();
      if (accepted) return;
    }
    setModalOpen(true);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${appName} Coaching App`,
          text: isHi
            ? `${appName} कोचिंग ऐप अपने फोन पर इंस्टॉल करें — Live Class, Daily Quiz व Result देखें!`
            : `Install ${appName} Coaching App on your phone for Live Classes, Daily Quiz & Results!`,
          url: shareUrl,
        });
      } catch {
        // cancelled by user
      }
    } else {
      await handleCopyLink();
    }
  };

  return (
    <>
      {variant === 'header' ? (
        <button
          type="button"
          onClick={handleTrigger}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-indigo-950 text-[11px] font-extrabold shadow-xs transition cursor-pointer shrink-0"
          title={
            isInstalled
              ? isHi
                ? 'ऐप शेयर करें'
                : 'Share App'
              : isHi
                ? 'ऐप डाउनलोड / शेयर करें'
                : 'Download / Share App'
          }
        >
          {isInstalled ? (
            <Share2 className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <Download className="w-3.5 h-3.5 shrink-0" />
          )}
          <span className="hidden sm:inline">
            {isInstalled
              ? isHi
                ? 'शेयर ऐप'
                : 'Share App'
              : isHi
                ? 'डाउनलोड ऐप'
                : 'Install App'}
          </span>
          <span className="sm:hidden">{isInstalled ? (isHi ? 'शेयर' : 'Share') : 'App'}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleTrigger}
          className="w-full flex items-center justify-between px-3 py-2.5 text-xs font-bold text-amber-950 bg-amber-100 hover:bg-amber-200 rounded-xl whitespace-nowrap cursor-pointer mb-2"
        >
          <span className="flex items-center gap-2">
            <Download className="w-4 h-4 text-amber-700" />
            {isInstalled
              ? isHi
                ? 'ऐप शेयर करें (Share App)'
                : 'Share App Link'
              : isHi
                ? 'ऐप डाउनलोड व शेयर करें'
                : 'Download & Share App'}
          </span>
          <Smartphone className="w-4 h-4 text-amber-700" />
        </button>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-indigo-100 overflow-hidden text-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#28157A] via-[#3B21A8] to-[#4C2CE0] p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <GyanDharaLogo size="sm" />
                <div>
                  <h3 className="text-sm font-extrabold">
                    {isHi ? `${appName} ऐप डाउनलोड व शेयर` : `Download & Share ${appName}`}
                  </h3>
                  <p className="text-[11px] text-indigo-100">
                    {isHi
                      ? 'अपने फोन में इंस्टॉल करें या छात्रों को भेजें'
                      : 'Install on phone or share with students'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Install Status / Action Box */}
              <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-100 space-y-2.5">
                <p className="text-xs font-extrabold text-[#28157A] flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-[#3B21A8]" />
                  {isHi ? '1. अपने फोन / कंप्यूटर में ऐप डाउनलोड करें' : '1. Install App on Your Device'}
                </p>

                {isInstalled ? (
                  <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
                    <Check className="w-4 h-4 shrink-0" />
                    {isHi
                      ? 'यह ऐप आपके डिवाइस में पहले से इंस्टॉल है!'
                      : 'This app is already installed on your device!'}
                  </div>
                ) : isInstallable ? (
                  <button
                    type="button"
                    onClick={install}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#28157A] to-[#4C2CE0] text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-sm hover:opacity-95 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    {isHi ? 'अभी ऐप डाउनलोड / इंस्टॉल करें' : 'Download & Install App Now'}
                  </button>
                ) : isIOS ? (
                  <div className="text-xs text-slate-700 space-y-1">
                    <p className="font-semibold">
                      {isHi ? 'iPhone / iPad (Safari) में इंस्टॉल करने के लिए:' : 'To install on iPhone / iPad (Safari):'}
                    </p>
                    <p>1. {isHi ? 'नीचे Share बटन (↑) दबाएं।' : 'Tap the Share icon in Safari.'}</p>
                    <p>
                      2.{' '}
                      {isHi
                        ? '"Add to Home Screen" चुनें और Add दबाएं।'
                        : 'Scroll down and tap "Add to Home Screen".'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="text-xs text-slate-700 space-y-1">
                      <p>
                        {isHi
                          ? 'Android / Chrome में 1-क्लिक इंस्टॉल करने के लिए नीचे "सीधे ब्राउज़र में खोलें" पर क्लिक करें, फिर Chrome मेनू (⋮) → "Install app / Add to Home screen" चुनें।'
                          : 'To install in 1 click on Android or Chrome, open the direct app link below, then choose Browser Menu (⋮) → "Install app / Add to Home screen".'}
                      </p>
                    </div>
                    {isInIframe && shareUrl && (
                      <a
                        href={shareUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#28157A] to-[#4C2CE0] text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-sm hover:opacity-95"
                      >
                        <ExternalLink className="w-4 h-4" />
                        {isHi ? 'सीधे ब्राउज़र में खोलें व Install करें' : 'Open Direct App Link to Install'}
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* Shareable App Link Section */}
              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-3">
                <p className="text-xs font-extrabold text-amber-950 flex items-center gap-1.5">
                  <Share2 className="w-4 h-4 text-amber-700" />
                  {isHi ? '2. किसी के पास ऐप डाउनलोड लिंक शेयर करें' : '2. Share App Link for Others to Download'}
                </p>

                {shareUrl.includes('ais-dev-') && (
                  <p className="text-[11px] font-medium text-amber-900 bg-amber-100/80 border border-amber-200 rounded-lg px-2.5 py-2 leading-relaxed">
                    {isHi
                      ? 'नोट: सभी छात्रों के फोन में पब्लिक लिंक खोलने के लिए पहले ऊपर Google AI Studio में "Share" / "Deploy" बटन से ऐप पब्लिश करें, फिर वहां से मिला पब्लिक लिंक भेजें।'
                      : 'Note: For others to open this app on their phones, publish/share the app first using the Share / Deploy button in Google AI Studio, then share that published link.'}
                  </p>
                )}

                <div className="flex items-center gap-2 bg-white border border-amber-200 rounded-xl p-2">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    aria-label="Shareable App Link"
                    className="flex-1 min-w-0 text-[11px] font-mono text-slate-700 bg-transparent outline-none"
                    onFocus={(e) => e.target.select()}
                  />
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#28157A] text-white text-[11px] font-bold shrink-0 cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? (isHi ? 'कॉपी हुआ!' : 'Copied!') : isHi ? 'कॉपी' : 'Copy'}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {isHi ? 'WhatsApp पर भेजें' : 'Send on WhatsApp'}
                  </a>

                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="py-2.5 px-3 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Share2 className="w-4 h-4 text-[#3B21A8]" />
                    {isHi ? 'अन्य ऐप्स से शेयर' : 'Share via Apps'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC<{ lang?: LanguageMode }> = ({ lang = 'hi' }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 lg:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3 py-2 text-xs font-bold text-white shadow-lg">
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>
        {lang === 'hi'
          ? 'ऑफ़लाइन मोड — सेव किया गया डेटा दिख रहा है'
          : 'Offline Mode — Cached data is active'}
      </span>
    </div>
  );
};
