import React, { useState } from 'react';
import { Award, CheckCircle2, ClipboardList, FileText, FileUp, Image as ImageIcon, MonitorPlay, PlusCircle, Upload } from 'lucide-react';
import { ASSETS } from '../data/academyData';
import { HomeworkItem, LanguageMode, OfflineExamResult, RecordedClass, StudyNote } from '../types/academy';
import { readPickedResultFile } from '../utils/offlineResultFile';

interface TeacherPageProps {
  lang: LanguageMode;
  categories?: string[];
  onAddClass: (cls: RecordedClass) => void;
  onAddNote: (note: StudyNote) => void;
  onAddHomework: (hw: HomeworkItem) => void;
  onAddOfflineResult: (result: OfflineExamResult) => void;
}

export const TeacherPage: React.FC<TeacherPageProps> = ({
  lang,
  categories = ['Class 10', 'Class 9', 'Class 11', 'Class 12', 'NCERT', 'UPSC', 'BPSC', 'SSC', 'Police', 'Other'],
  onAddClass,
  onAddNote,
  onAddHomework,
  onAddOfflineResult,
}) => {
  const isHi = lang === 'hi';
  const [activeTab, setActiveTab] = useState<'class' | 'note' | 'homework' | 'offlineResult'>('class');
  const [feedback, setFeedback] = useState('');

  const [classTitle, setClassTitle] = useState('');
  const [classSubject, setClassSubject] = useState('Science');
  const [classCategory, setClassCategory] = useState<string>(categories[0] || 'Class 10');

  const [noteTitle, setNoteTitle] = useState('');
  const [noteSubject, setNoteSubject] = useState('Science');
  const [noteCategory, setNoteCategory] = useState<string>(categories[0] || 'Class 10');

  const [hwTitle, setHwTitle] = useState('');
  const [hwSubject, setHwSubject] = useState('Science');

  const [offResTitle, setOffResTitle] = useState('');
  const [offResCategory, setOffResCategory] = useState<string>(categories[0] || 'Class 10');
  const [offResDate, setOffResDate] = useState('28 Nov 2026');
  const [offResPhotoUrl, setOffResPhotoUrl] = useState('');
  const [offResPhotoName, setOffResPhotoName] = useState('');
  const [offResPdfUrl, setOffResPdfUrl] = useState('');
  const [offResPdfName, setOffResPdfName] = useState('');
  const [offResDesc, setOffResDesc] = useState('');

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3000);
  };

  const handlePublishClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!classTitle.trim()) return;
    onAddClass({
      id: `cls-${Date.now()}`,
      titleHi: classTitle.trim(),
      titleEn: classTitle.trim(),
      courseCategory: classCategory,
      subject: classSubject,
      instructor: 'Dr. Arvind Mishra',
      durationLabel: '35:00',
      durationMins: 35,
      uploadDate: '28 Nov 2026',
      watchedPercent: 0,
      bookmarked: false,
      summaryPoints: ['Added from GYAN DHARA Teacher Panel'],
    });
    setClassTitle('');
    showToast('New class added to Online Classes!');
  };

  const handlePublishNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim()) return;
    onAddNote({
      id: `note-${Date.now()}`,
      titleHi: noteTitle.trim(),
      titleEn: noteTitle.trim(),
      subject: noteSubject,
      noteType: 'PDF',
      examCategory: noteCategory,
      pages: 30,
      sizeMb: '2.8 MB',
      updatedAt: '28 Nov 2026',
      author: 'Dr. Arvind Mishra',
      previewText: 'Uploaded via GYAN DHARA Teacher Panel.',
    });
    setNoteTitle('');
    showToast('PDF Note uploaded to Notes & PDF!');
  };

  const handlePublishHw = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwTitle.trim()) return;
    onAddHomework({
      id: `hw-${Date.now()}`,
      itemType: 'Assignment',
      titleHi: hwTitle.trim(),
      titleEn: hwTitle.trim(),
      subject: hwSubject,
      instructor: 'Dr. Arvind Mishra',
      dueDate: '02 Dec 2026',
      status: 'pending',
    });
    setHwTitle('');
    showToast('Assignment published to Homework & Assignment!');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="bg-white rounded-2xl border border-indigo-100 shadow-xs p-5 flex items-center gap-4">
        <img
          src={ASSETS.instructor}
          alt="Dr. Arvind Mishra"
          referrerPolicy="no-referrer"
          className="w-12 h-12 rounded-full object-cover border border-indigo-200"
        />
        <div>
          <h1 className="text-lg font-bold text-slate-900">
            {isHi ? 'शिक्षक पैनल (Teacher Panel)' : 'Teacher Panel'}
          </h1>
          <p className="text-xs text-slate-500">Dr. Arvind Mishra · Senior Faculty</p>
        </div>
      </div>

      {/* 3 Cards matching screenshot: My Classes | Upload Content | Assignments */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setActiveTab('class')}
          className={`w-full text-left p-4 rounded-2xl border flex items-center gap-3.5 transition-all cursor-pointer ${
            activeTab === 'class'
              ? 'bg-indigo-50/70 border-[#3B21A8]'
              : 'bg-white border-indigo-100/80'
          }`}
        >
          <div className="w-11 h-11 rounded-xl bg-sky-100 flex items-center justify-center shrink-0">
            <MonitorPlay className="w-5 h-5 text-sky-600" />
          </div>
          <span className="text-sm font-bold text-slate-900">My Classes (Add Video Class)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('note')}
          className={`w-full text-left p-4 rounded-2xl border flex items-center gap-3.5 transition-all cursor-pointer ${
            activeTab === 'note'
              ? 'bg-indigo-50/70 border-[#3B21A8]'
              : 'bg-white border-indigo-100/80'
          }`}
        >
          <div className="w-11 h-11 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
            <FileUp className="w-5 h-5 text-blue-600" />
          </div>
          <span className="text-sm font-bold text-slate-900">Upload Content (Notes & PDF)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('homework')}
          className={`w-full text-left p-4 rounded-2xl border flex items-center gap-3.5 transition-all cursor-pointer ${
            activeTab === 'homework'
              ? 'bg-indigo-50/70 border-[#3B21A8]'
              : 'bg-white border-indigo-100/80'
          }`}
        >
          <div className="w-11 h-11 rounded-xl bg-rose-100 flex items-center justify-center shrink-0">
            <ClipboardList className="w-5 h-5 text-rose-600" />
          </div>
          <span className="text-sm font-bold text-slate-900">Assignments (Create Homework)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('offlineResult')}
          className={`w-full text-left p-4 rounded-2xl border flex items-center gap-3.5 transition-all cursor-pointer ${
            activeTab === 'offlineResult'
              ? 'bg-indigo-50/70 border-[#3B21A8]'
              : 'bg-white border-indigo-100/80'
          }`}
        >
          <div className="w-11 h-11 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5 text-amber-600" />
          </div>
          <span className="text-sm font-bold text-slate-900">
            {isHi ? 'ऑफलाइन परीक्षा रिजल्ट अपलोड (PDF / Photo)' : 'Offline Exam Result Upload (PDF / Photo)'}
          </span>
        </button>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-indigo-100 shadow-xs p-6">
        {activeTab === 'class' && (
          <form onSubmit={handlePublishClass} className="space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Upload New Recorded Class</h2>
            <input
              type="text"
              value={classTitle}
              onChange={(e) => setClassTitle(e.target.value)}
              placeholder="Class Title (e.g. कक्षा 10 विज्ञान – अध्याय 1)"
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={classCategory}
                onChange={(e) => setClassCategory(e.target.value)}
                className="px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={classSubject}
                onChange={(e) => setClassSubject(e.target.value)}
                placeholder="Subject"
                className="px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              Publish Class
            </button>
          </form>
        )}

        {activeTab === 'note' && (
          <form onSubmit={handlePublishNote} className="space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Upload PDF / Study Notes</h2>
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Note Title (e.g. Class 10 Science Notes PDF)"
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={noteCategory}
                onChange={(e) => setNoteCategory(e.target.value)}
                className="px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={noteSubject}
                onChange={(e) => setNoteSubject(e.target.value)}
                placeholder="Subject"
                className="px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              Upload PDF Note
            </button>
          </form>
        )}

        {activeTab === 'homework' && (
          <form onSubmit={handlePublishHw} className="space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Assign New Homework / Assignment</h2>
            <input
              type="text"
              value={hwTitle}
              onChange={(e) => setHwTitle(e.target.value)}
              placeholder="Assignment Title"
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              value={hwSubject}
              onChange={(e) => setHwSubject(e.target.value)}
              placeholder="Subject"
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              Assign Homework
            </button>
          </form>
        )}

        {activeTab === 'offlineResult' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!offResTitle.trim()) return;
              onAddOfflineResult({
                id: `offres-${Date.now()}`,
                titleHi: offResTitle.trim(),
                titleEn: offResTitle.trim(),
                examCategory: offResCategory,
                examDate: offResDate.trim() || '28 Nov 2026',
                description: offResDesc.trim() || undefined,
                photoUrl: offResPhotoUrl || undefined,
                photoFileName: offResPhotoName || undefined,
                pdfUrl: offResPdfUrl || undefined,
                pdfFileName: offResPdfName || undefined,
                uploadedBy: 'Teacher Panel',
                uploadedAt: 'Today',
              });
              setOffResTitle('');
              setOffResPhotoUrl('');
              setOffResPhotoName('');
              setOffResPdfUrl('');
              setOffResPdfName('');
              setOffResDesc('');
              showToast(
                isHi
                  ? 'ऑफलाइन परीक्षा रिजल्ट होम पेज पर अपलोड हो गया!'
                  : 'Offline Exam Result published to Home Page!'
              );
            }}
            className="space-y-4"
          >
            <h2 className="text-sm font-bold text-slate-900">
              {isHi ? 'ऑफलाइन परीक्षा रिजल्ट अपलोड करें (PDF / Photo)' : 'Upload Offline Exam Result (PDF / Photo)'}
            </h2>
            <input
              type="text"
              value={offResTitle}
              onChange={(e) => setOffResTitle(e.target.value)}
              placeholder={isHi ? 'परीक्षा का शीर्षक (जैसे कक्षा 10 ऑफलाइन टेस्ट रिजल्ट)' : 'Offline Exam Result Title'}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={offResCategory}
                onChange={(e) => setOffResCategory(e.target.value)}
                className="px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={offResDate}
                onChange={(e) => setOffResDate(e.target.value)}
                placeholder="Exam Date"
                className="px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-bold text-[#28157A] bg-indigo-50 border border-indigo-200 rounded-xl cursor-pointer">
                <ImageIcon className="w-4 h-4" />
                {offResPhotoName ? offResPhotoName : isHi ? 'रिजल्ट फोटो अपलोड करें' : 'Upload Result Photo'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const picked = await readPickedResultFile(file);
                    setOffResPhotoUrl(picked.url);
                    setOffResPhotoName(picked.fileName);
                  }}
                  className="hidden"
                />
              </label>
              <label className="flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl cursor-pointer">
                <FileText className="w-4 h-4" />
                {offResPdfName ? offResPdfName : isHi ? 'रिजल्ट PDF अपलोड करें' : 'Upload Result PDF'}
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const picked = await readPickedResultFile(file);
                    setOffResPdfUrl(picked.url);
                    setOffResPdfName(picked.fileName);
                  }}
                  className="hidden"
                />
              </label>
            </div>

            <textarea
              rows={2}
              value={offResDesc}
              onChange={(e) => setOffResDesc(e.target.value)}
              placeholder={isHi ? 'रिजल्ट विवरण (वैकल्पिक)' : 'Details (Optional)'}
              className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              {isHi ? 'ऑफलाइन रिजल्ट पब्लिश करें' : 'Publish Offline Result'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
