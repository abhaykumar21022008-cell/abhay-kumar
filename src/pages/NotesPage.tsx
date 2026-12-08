import React, { useState } from 'react';
import { Download, Eye, FileText, X } from 'lucide-react';
import { LanguageMode, StudyNote } from '../types/academy';
import { downloadStudyNoteFile } from '../utils/downloadNote';

interface NotesPageProps {
  lang: LanguageMode;
  notes: StudyNote[];
}

export const NotesPage: React.FC<NotesPageProps> = ({ lang, notes }) => {
  const isHi = lang === 'hi';
  const [filterType, setFilterType] = useState<'All' | 'Notes' | 'PDF' | 'PYQ'>('All');
  const [previewNote, setPreviewNote] = useState<StudyNote | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  const filtered = notes.filter((n) => filterType === 'All' || n.noteType === filterType);

  const handleDownload = (note: StudyNote) => {
    downloadStudyNoteFile(note);
    setDownloadedId(note.id);
    setTimeout(() => setDownloadedId(null), 2000);
  };

  return (
    <div className="space-y-5">
      {/* Filter Buttons: All | Notes | PDF | PYQ */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {(['All', 'Notes', 'PDF', 'PYQ'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFilterType(type)}
              className={`px-4 py-2 text-xs font-bold rounded-full border transition-all cursor-pointer ${
                filterType === type
                  ? 'bg-gradient-to-r from-[#28157A] to-[#4C2CE0] text-white border-transparent shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500 font-medium">
          {filtered.length} {isHi ? 'फाइलें उपलब्ध' : 'study documents available'}
        </p>
      </div>

      {/* PDF Cards matching screenshot */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filtered.map((note) => (
          <article
            key={note.id}
            className="bg-white rounded-2xl border border-indigo-100/80 shadow-xs p-4 flex items-center justify-between gap-3"
          >
            <button
              type="button"
              onClick={() => setPreviewNote(note)}
              className="flex items-center gap-3.5 min-w-0 text-left cursor-pointer"
            >
              <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-200 flex flex-col items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-rose-600" />
                <span className="text-[9px] font-bold text-rose-700 leading-none mt-0.5">PDF</span>
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-slate-900 truncate">
                  {isHi ? note.titleHi : note.titleEn}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums truncate">
                  Size : {note.sizeMb} · {note.subject}
                  {note.fileUrl ? (isHi ? ' · PDF संलग्न' : ' · PDF Attached') : ''}
                </p>
              </div>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setPreviewNote(note)}
                className="p-2.5 text-slate-600 hover:text-[#3B21A8] rounded-xl hover:bg-indigo-50 cursor-pointer"
                aria-label="Preview note"
              >
                <Eye className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDownload(note)}
                className="p-2.5 text-[#3B21A8] bg-indigo-50 hover:bg-indigo-100 rounded-xl cursor-pointer"
                aria-label="Download note"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {downloadedId && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
          {isHi ? 'स्टडी नोट्स फाइल डाउनलोड हो गई!' : 'Study material downloaded successfully!'}
        </div>
      )}

      {previewNote && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs font-semibold text-[#3B21A8]">
                  {previewNote.examCategory} · {previewNote.subject} · {previewNote.sizeMb}
                </p>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">
                  {isHi ? previewNote.titleHi : previewNote.titleEn}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewNote(null)}
                className="p-2 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="py-4 space-y-3">
              <p className="text-sm text-slate-700 leading-relaxed">{previewNote.previewText}</p>
              {previewNote.fileUrl && previewNote.fileUrl.startsWith('data:application/pdf') && (
                <iframe
                  src={previewNote.fileUrl}
                  title={previewNote.fileName || previewNote.titleEn}
                  className="w-full h-64 rounded-xl border border-slate-200"
                />
              )}
              {previewNote.fileName && (
                <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1.5">
                  {isHi ? `फ़ाइल संलग्न: ${previewNote.fileName}` : `Attached file: ${previewNote.fileName}`}
                </p>
              )}
            </div>
            <div className="pt-4 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPreviewNote(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-xl cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleDownload(previewNote)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer"
              >
                <Download className="w-4 h-4" />
                {previewNote.fileUrl
                  ? isHi
                    ? 'असली PDF डाउनलोड / खोलें'
                    : 'Download / Open PDF'
                  : 'Download PDF Notes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
