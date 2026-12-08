import React from 'react';
import { Image as ImageIcon, PlusCircle, RotateCcw, Trash2, Upload } from 'lucide-react';
import { LanguageMode, TopperPosterSlide } from '../types/academy';
import { readPickedResultFile } from '../utils/offlineResultFile';

interface AdminTopperPosterManagerProps {
  lang: LanguageMode;
  posters: TopperPosterSlide[];
  onAddPoster: (poster: TopperPosterSlide) => void;
  onUpdatePoster: (poster: TopperPosterSlide) => void;
  onDeletePoster: (id: string) => void;
  onResetPosters: () => void;
  onNotify: (msg: string) => void;
}

export const AdminTopperPosterManager: React.FC<AdminTopperPosterManagerProps> = ({
  lang,
  posters,
  onAddPoster,
  onUpdatePoster,
  onDeletePoster,
  onResetPosters,
  onNotify,
}) => {
  const isHi = lang === 'hi';

  const handleUploadPosterImage = async (
    poster: TopperPosterSlide,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const picked = await readPickedResultFile(file);
      onUpdatePoster({
        ...poster,
        imageUrl: picked.url,
        imageFileName: picked.fileName,
      });
      onNotify(
        isHi
          ? `${poster.rankLabel} का YouTube थंबनेल पोस्टर अपलोड हो गया!`
          : `Poster uploaded for ${poster.rankLabel}!`
      );
    } catch (err) {
      onNotify(
        err instanceof Error
          ? err.message
          : isHi
            ? 'पोस्टर इमेज अपलोड करने में त्रुटि आई।'
            : 'Failed to upload poster image.'
      );
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-[#3B21A8]" />
            {isHi
              ? `3 टॉपर पोस्टर लगाएं (YouTube Thumbnail 16:9 · 2.5 सेकंड स्लाइडर)`
              : `Topper Posters Manager (YouTube Thumbnail 16:9 · Auto Slide)`}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isHi
              ? 'तीनों टॉपर के 16:9 पोस्टर अपलोड करें — ये Home Page पर सर्च बार के ठीक ऊपर 2.5 सेकंड में बदलते रहेंगे।'
              : 'Upload 16:9 YouTube-thumbnail posters for the 3 toppers. They auto-rotate every 2.5s above the Home Result search bar.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onAddPoster({
                id: `topper-${Date.now()}`,
                rankLabel: `#${posters.length + 1} TOPPER`,
                studentName: isHi ? 'नया टॉपर छात्र' : 'New Topper',
                marksLabel: '400 / 500',
                examCategory: 'Class 10 Board Exam — 2026',
                imageUrl: posters[0]?.imageUrl || '',
                showCaptionOverlay: true,
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#28157A] rounded-xl cursor-pointer whitespace-nowrap"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            {isHi ? 'पोस्टर जोड़ें' : 'Add Poster'}
          </button>
          <button
            type="button"
            onClick={() => {
              onResetPosters();
              onNotify(
                isHi ? 'डिफ़ॉल्ट 3 टॉपर पोस्टर रीसेट हो गए!' : 'Default 3 topper posters restored!'
              );
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {isHi ? 'डिफ़ॉल्ट रीसेट' : 'Reset'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {posters.map((poster, idx) => (
          <div
            key={poster.id}
            className="p-3.5 rounded-2xl border border-indigo-100 bg-slate-50/70 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#28157A]">
                {isHi ? `टॉपर पोस्टर #${idx + 1}` : `Topper Poster #${idx + 1}`}
              </span>
              {posters.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    onDeletePoster(poster.id);
                    onNotify(isHi ? 'पोस्टर हटाया गया' : 'Poster deleted');
                  }}
                  className="p-1 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                  title="Delete poster"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* 16:9 YouTube Thumbnail Preview */}
            <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-indigo-200 bg-slate-900">
              {poster.imageUrl && (
                <img
                  src={poster.imageUrl}
                  alt={poster.studentName}
                  className="w-full h-full object-cover"
                />
              )}
              {poster.showCaptionOverlay && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/60 to-transparent px-3 py-2 text-white">
                  <p className="text-[10px] font-bold text-amber-300 uppercase">
                    {poster.rankLabel}
                  </p>
                  <p className="text-xs font-extrabold truncate">
                    {poster.studentName} · {poster.marksLabel}
                  </p>
                </div>
              )}
            </div>

            {/* Upload Custom 16:9 Poster Image */}
            <label className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer hover:opacity-95">
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {poster.imageFileName ||
                  (isHi ? '16:9 पोस्टर फोटो अपलोड करें' : 'Upload 16:9 Poster Image')}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleUploadPosterImage(poster, e)}
                className="hidden"
              />
            </label>

            <div className="space-y-2">
              <input
                type="text"
                value={poster.rankLabel}
                onChange={(e) => onUpdatePoster({ ...poster, rankLabel: e.target.value })}
                placeholder="Rank (e.g. 1st TOPPER · RANK #1)"
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg font-bold"
              />
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={poster.studentName}
                  onChange={(e) => onUpdatePoster({ ...poster, studentName: e.target.value })}
                  placeholder={isHi ? 'टॉपर का नाम' : 'Student Name'}
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg font-semibold"
                />
                <input
                  type="text"
                  value={poster.marksLabel}
                  onChange={(e) => onUpdatePoster({ ...poster, marksLabel: e.target.value })}
                  placeholder="Marks (432 / 500)"
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg font-mono"
                />
              </div>
              <input
                type="text"
                value={poster.examCategory}
                onChange={(e) => onUpdatePoster({ ...poster, examCategory: e.target.value })}
                placeholder="Exam Label (Class 10 Board Exam)"
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
              />
              <label className="flex items-center gap-2 text-[11px] font-semibold text-slate-700 cursor-pointer pt-0.5">
                <input
                  type="checkbox"
                  checked={Boolean(poster.showCaptionOverlay)}
                  onChange={(e) =>
                    onUpdatePoster({ ...poster, showCaptionOverlay: e.target.checked })
                  }
                  className="rounded border-slate-300 text-[#28157A]"
                />
                <span>
                  {isHi
                    ? 'पोस्टर के ऊपर नाम व रैंक टेक्स्ट दिखाएं'
                    : 'Show Name & Rank overlay on poster'}
                </span>
              </label>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
