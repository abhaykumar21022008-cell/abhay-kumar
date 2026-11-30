import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  FileCheck2,
  FileText,
  Image as ImageIcon,
  PlusCircle,
  Share2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { LanguageMode, OfflineExamResult, OfflineSubjectMark } from '../types/academy';
import {
  calculateBoardResultSummary,
  DEFAULT_CLASS10_SUBJECTS,
} from '../utils/boardResultCalc';
import {
  downloadBoardMarksheetHtml,
  downloadOfflineResultAsset,
  readPickedResultFile,
} from '../utils/offlineResultFile';
import {
  buildSingleResultShareText,
  buildSingleResultShareUrl,
  shareOrCopyResultLink,
} from '../utils/resultShare';

interface OfflineResultUploadModalProps {
  lang: LanguageMode;
  categories: string[];
  defaultUploader?: string;
  onClose: () => void;
  onSave: (result: OfflineExamResult) => void;
}

export const OfflineResultUploadModal: React.FC<OfflineResultUploadModalProps> = ({
  lang,
  categories,
  defaultUploader = 'Admin',
  onClose,
  onSave,
}) => {
  const isHi = lang === 'hi';
  const [studentName, setStudentName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [title, setTitle] = useState('कक्षा 10 बोर्ड मॉडल परीक्षा — 2026');
  const [category, setCategory] = useState(categories[0] || 'Class 10');
  const [examDate, setExamDate] = useState('29 Nov 2026');
  const [batchOrCenter, setBatchOrCenter] = useState('Class 10 Board Batch');

  const [subjectMarks, setSubjectMarks] = useState<OfflineSubjectMark[]>(() =>
    DEFAULT_CLASS10_SUBJECTS.map((s) => ({ ...s }))
  );

  const [ansUrl, setAnsUrl] = useState('');
  const [ansFileName, setAnsFileName] = useState('');
  const [ansType, setAnsType] = useState<'image' | 'pdf'>('image');
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoFileName, setPhotoFileName] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');
  const [pdfFileName, setPdfFileName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const summary = calculateBoardResultSummary(subjectMarks);

  const handleAnsPaperPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const picked = await readPickedResultFile(file);
      const isPdf = file.type.includes('pdf') || file.name.toLowerCase().endsWith('.pdf');
      setAnsUrl(picked.url);
      setAnsFileName(`${picked.fileName} (${picked.sizeLabel})`);
      setAnsType(isPdf ? 'pdf' : 'image');
      setErrorMsg('');
    } catch {
      setErrorMsg(isHi ? 'उत्तर पुस्तिका फ़ाइल पढ़ने में त्रुटि।' : 'Failed to read Answer Paper.');
    }
  };

  const handlePhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const picked = await readPickedResultFile(file);
      setPhotoUrl(picked.url);
      setPhotoFileName(`${picked.fileName} (${picked.sizeLabel})`);
      setErrorMsg('');
    } catch {
      setErrorMsg(isHi ? 'फोटो पढ़ने में त्रुटि।' : 'Failed to read photo.');
    }
  };

  const handlePdfPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const picked = await readPickedResultFile(file);
      setPdfUrl(picked.url);
      setPdfFileName(`${picked.fileName} (${picked.sizeLabel})`);
      setErrorMsg('');
    } catch {
      setErrorMsg(isHi ? 'PDF पढ़ने में त्रुटि।' : 'Failed to read PDF.');
    }
  };

  const updateSubjectRow = (idx: number, patch: Partial<OfflineSubjectMark>) => {
    setSubjectMarks((prev) => prev.map((row, i) => (i === idx ? { ...row, ...patch } : row)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() && !photoUrl && !pdfUrl) {
      setErrorMsg(
        isHi
          ? 'कृपया छात्र का नाम लिखें (या रिजल्ट फोटो/PDF अपलोड करें)।'
          : 'Please enter the Student Name or upload a Result Photo/PDF.'
      );
      return;
    }

    onSave({
      id: `offres-${Date.now()}`,
      studentName: studentName.trim() || undefined,
      rollNumber: rollNumber.trim() || `GD${Math.floor(10300 + Math.random() * 899)}`,
      fatherName: fatherName.trim() || undefined,
      division: summary.division,
      subjectMarks: studentName.trim() ? subjectMarks : undefined,
      answerPaperUrl: ansUrl || undefined,
      answerPaperFileName: ansFileName || undefined,
      answerPaperType: ansUrl ? ansType : undefined,
      titleHi: title.trim() || 'ऑफलाइन बोर्ड परीक्षा रिजल्ट',
      titleEn: title.trim() || 'Offline Board Exam Result',
      examCategory: category,
      examDate: examDate.trim() || '29 Nov 2026',
      batchOrCenter: batchOrCenter.trim() || undefined,
      photoUrl: photoUrl || undefined,
      photoFileName: photoFileName || undefined,
      pdfUrl: pdfUrl || undefined,
      pdfFileName: pdfFileName || undefined,
      uploadedBy: defaultUploader,
      uploadedAt: 'Today',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-indigo-100">
        <div className="bg-gradient-to-r from-[#1E1470] via-[#28157A] to-[#4C2CE0] text-white px-5 py-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <Award className="w-5 h-5 text-amber-300" />
            <div>
              <h2 className="text-sm sm:text-base font-bold">
                {isHi ? 'बोर्ड परीक्षा ऑफलाइन रिजल्ट अपलोड करें' : 'Upload Offline Board Exam Result'}
              </h2>
              <p className="text-[11px] text-indigo-100">
                {isHi
                  ? 'छात्र का नाम, विषयवार ऑब्जेक्टिव/सब्जेक्टिव अंक व Answer Paper (Photo/PDF) जोड़ें'
                  : 'Add Student Name, Objective/Subjective marks & Answer Paper'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
              {errorMsg}
            </div>
          )}

          {/* Student Info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isHi ? 'छात्र का नाम *' : 'Student Name *'}
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g. Abhay Kumar"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isHi ? 'रोल नंबर' : 'Roll No.'}
              </label>
              <input
                type="text"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                placeholder="GD10250"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isHi ? 'पिता का नाम (वैकल्पिक)' : "Father's Name"}
              </label>
              <input
                type="text"
                value={fatherName}
                onChange={(e) => setFatherName(e.target.value)}
                placeholder="Father's Name"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          {/* Exam Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isHi ? 'परीक्षा का नाम' : 'Exam Name'}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isHi ? 'कक्षा / श्रेणी' : 'Class / Category'}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              placeholder="Exam Date (29 Nov 2026)"
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              value={batchOrCenter}
              onChange={(e) => setBatchOrCenter(e.target.value)}
              placeholder="Batch / Center"
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          {/* Subject-wise Objective + Subjective Marks Table */}
          <div className="border border-indigo-100 rounded-2xl overflow-hidden">
            <div className="bg-indigo-50/70 px-4 py-2.5 flex items-center justify-between">
              <span className="text-xs font-bold text-[#28157A]">
                {isHi
                  ? 'विषयवार अंक (Objective + Subjective)'
                  : 'Subject-wise Objective & Subjective Marks'}
              </span>
              <span className="text-xs font-mono font-extrabold text-emerald-700 tabular-nums">
                Total: {summary.totalObtained}/{summary.totalMax} ({summary.percentage}% · {summary.division})
              </span>
            </div>
            <div className="divide-y divide-slate-100 p-3 space-y-2">
              {subjectMarks.map((row, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center pt-1.5 first:pt-0">
                  <input
                    type="text"
                    value={row.subject}
                    onChange={(e) => updateSubjectRow(idx, { subject: e.target.value })}
                    className="col-span-5 px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg font-semibold"
                    placeholder="Subject"
                  />
                  <div className="col-span-3">
                    <input
                      type="number"
                      min={0}
                      max={row.maxObjective || 50}
                      value={row.objectiveMarks}
                      onChange={(e) =>
                        updateSubjectRow(idx, { objectiveMarks: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="w-full px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg font-mono text-center"
                      placeholder="Obj"
                      title="Objective Marks"
                    />
                  </div>
                  <div className="col-span-3">
                    <input
                      type="number"
                      min={0}
                      max={row.maxSubjective || 50}
                      value={row.subjectiveMarks}
                      onChange={(e) =>
                        updateSubjectRow(idx, { subjectiveMarks: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="w-full px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg font-mono text-center"
                      placeholder="Subj"
                      title="Subjective Marks"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSubjectMarks((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="col-span-1 p-1 text-rose-500 hover:bg-rose-50 rounded cursor-pointer flex justify-center"
                    title="Remove subject"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setSubjectMarks((prev) => [
                    ...prev,
                    { subject: 'अंग्रेजी (English)', objectiveMarks: 0, subjectiveMarks: 0, maxObjective: 50, maxSubjective: 50 },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-bold text-[#3B21A8] hover:underline pt-1 cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                {isHi ? 'विषय जोड़ें (Add Subject)' : 'Add Subject'}
              </button>
            </div>
          </div>

          {/* Answer Paper + Optional Result Photo/PDF */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <label className="p-3 rounded-xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 space-y-1.5 cursor-pointer block">
              <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 shrink-0" />
                {isHi ? 'Ans Paper (Photo/PDF)' : 'Answer Paper'}
              </span>
              <span className="block text-[11px] text-emerald-700 truncate">
                {ansFileName || (isHi ? 'उत्तर पुस्तिका चुनें' : 'Pick Photo / PDF')}
              </span>
              <input
                type="file"
                accept="image/*,application/pdf,.pdf"
                onChange={handleAnsPaperPick}
                className="hidden"
              />
            </label>

            <label className="p-3 rounded-xl border border-dashed border-indigo-200 bg-indigo-50/40 space-y-1.5 cursor-pointer block">
              <span className="text-xs font-bold text-[#28157A] flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 shrink-0" />
                {isHi ? 'रिजल्ट फोटो (वैकल्पिक)' : 'Sheet Photo'}
              </span>
              <span className="block text-[11px] text-slate-600 truncate">
                {photoFileName || (isHi ? 'फोटो चुनें' : 'Choose Photo')}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoPick}
                className="hidden"
              />
            </label>

            <label className="p-3 rounded-xl border border-dashed border-rose-200 bg-rose-50/40 space-y-1.5 cursor-pointer block">
              <span className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
                <FileText className="w-4 h-4 shrink-0" />
                {isHi ? 'PDF (वैकल्पिक)' : 'Result PDF'}
              </span>
              <span className="block text-[11px] text-slate-600 truncate">
                {pdfFileName || (isHi ? 'PDF चुनें' : 'Choose PDF')}
              </span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={handlePdfPick}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
            >
              {isHi ? 'रद्द करें' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl shadow cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              {isHi ? 'बोर्ड रिजल्ट पब्लिश करें' : 'Publish Board Result'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface OfflineResultViewerModalProps {
  lang: LanguageMode;
  result: OfflineExamResult;
  initialTab?: 'marksheet' | 'anspaper' | 'photo' | 'pdf';
  onClose: () => void;
}

export const OfflineResultViewerModal: React.FC<OfflineResultViewerModalProps> = ({
  lang,
  result,
  initialTab,
  onClose,
}) => {
  const isHi = lang === 'hi';
  const hasBoardMarks = Boolean(result.subjectMarks && result.subjectMarks.length > 0);
  const hasAnsPaper = Boolean(result.answerPaperUrl);

  const resolvedDefault: 'marksheet' | 'anspaper' | 'photo' | 'pdf' =
    initialTab || (hasBoardMarks ? 'marksheet' : result.photoUrl ? 'photo' : 'pdf');

  const [viewMode, setViewMode] = useState<'marksheet' | 'anspaper' | 'photo' | 'pdf'>(
    resolvedDefault
  );
  const [shareMsg, setShareMsg] = useState('');

  const summary = calculateBoardResultSummary(result.subjectMarks ?? [], result.division);

  const handleShareStudentResult = async () => {
    const url = buildSingleResultShareUrl(result);
    const text = buildSingleResultShareText(result);
    const outcome = await shareOrCopyResultLink({
      title: `${result.studentName || result.titleHi} — GYAN DHARA Result`,
      text,
      url,
    });
    if (outcome === 'shared') {
      setShareMsg(
        isHi
          ? 'रिजल्ट लिंक शेयर किया गया — एक क्लिक में सीधे खुलेगा!'
          : 'Result link shared — opens directly in one click!'
      );
    } else if (outcome === 'copied') {
      setShareMsg(
        isHi
          ? 'शेयर लिंक कॉपी हो गया! जिसे भी भेजेंगे वह एक क्लिक में सीधे यह रिजल्ट देख पाएगा।'
          : 'Share link copied! Anyone opening it will view this result directly.'
      );
    }
    setTimeout(() => setShareMsg(''), 4000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-indigo-200">
        {/* Top Controls & Tabs */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 sticky top-0 bg-white z-10">
          <div className="inline-flex flex-wrap p-1 bg-slate-100 rounded-xl gap-1">
            {hasBoardMarks && (
              <button
                type="button"
                onClick={() => setViewMode('marksheet')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer ${
                  viewMode === 'marksheet'
                    ? 'bg-[#28157A] text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                {isHi ? 'बोर्ड मार्कशीट' : 'Board Marksheet'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setViewMode('anspaper')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer ${
                viewMode === 'anspaper'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              <FileCheck2 className="w-3.5 h-3.5" />
              {isHi ? 'Ans Paper (उत्तर पुस्तिका)' : 'Ans Paper'}
            </button>
            {result.photoUrl && (
              <button
                type="button"
                onClick={() => setViewMode('photo')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer ${
                  viewMode === 'photo'
                    ? 'bg-[#28157A] text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                {isHi ? 'फोटो' : 'Photo'}
              </button>
            )}
            {(result.pdfUrl || result.pdfFileName) && (
              <button
                type="button"
                onClick={() => setViewMode('pdf')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer ${
                  viewMode === 'pdf'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                PDF
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleShareStudentResult}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl shadow-xs hover:opacity-95 cursor-pointer whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5" />
              {isHi ? 'रिजल्ट शेयर करें' : 'Share Result'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-slate-100 cursor-pointer shrink-0"
              aria-label="Close viewer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          {shareMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{shareMsg}</span>
            </div>
          )}

          {/* BOARD MARKSHEET VIEW */}
          {viewMode === 'marksheet' && hasBoardMarks && (
            <div className="rounded-2xl border-2 border-[#28157A] overflow-hidden shadow-sm">
              {/* Official Board Marksheet Header */}
              <div className="bg-gradient-to-r from-[#1E1470] via-[#28157A] to-[#4C2CE0] text-white px-5 py-4 text-center">
                <p className="text-[11px] font-bold tracking-widest uppercase text-amber-300">
                  GYAN DHARA EXAMINATION BOARD · STATEMENT OF MARKS
                </p>
                <h2 className="text-base sm:text-lg font-extrabold mt-0.5">
                  {isHi ? result.titleHi : result.titleEn}
                </h2>
                <p className="text-xs text-indigo-100 mt-0.5">
                  {result.examCategory} · {result.examDate}
                  {result.batchOrCenter ? ` · ${result.batchOrCenter}` : ''}
                </p>
              </div>

              {/* Candidate Particulars */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-indigo-50/50 px-5 py-3.5 border-b border-indigo-100 text-xs">
                <div>
                  <p className="text-slate-500 font-semibold">{isHi ? 'छात्र का नाम' : 'Student Name'}</p>
                  <p className="font-extrabold text-slate-900 text-sm mt-0.5">
                    {result.studentName || 'Student'}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 font-semibold">{isHi ? 'रोल नंबर' : 'Roll Number'}</p>
                  <p className="font-mono font-extrabold text-[#28157A] text-sm mt-0.5">
                    {result.rollNumber || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 font-semibold">{isHi ? 'पिता का नाम' : "Father's Name"}</p>
                  <p className="font-bold text-slate-800 mt-0.5">{result.fatherName || '—'}</p>
                </div>
                <div>
                  <p className="text-slate-500 font-semibold">{isHi ? 'परिणाम / श्रेणी' : 'Result / Division'}</p>
                  <span
                    className={`inline-block mt-0.5 px-2.5 py-0.5 rounded-md font-extrabold text-[11px] whitespace-nowrap ${
                      summary.passed
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {summary.division} ({summary.percentage}%)
                  </span>
                </div>
              </div>

              {/* Subject-wise Objective + Subjective + Total Marks Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-[11px] sm:text-xs uppercase">
                      <th className="py-2.5 px-4 font-bold">{isHi ? 'विषय (Subject)' : 'Subject'}</th>
                      <th className="py-2.5 px-3 text-center font-bold">{isHi ? 'पूर्णांक' : 'Max'}</th>
                      <th className="py-2.5 px-3 text-center font-bold text-[#28157A]">
                        {isHi ? 'ऑब्जेक्टिव' : 'Objective'}
                      </th>
                      <th className="py-2.5 px-3 text-center font-bold text-indigo-700">
                        {isHi ? 'सब्जेक्टिव' : 'Subjective'}
                      </th>
                      <th className="py-2.5 px-4 text-center font-bold text-emerald-800">
                        {isHi ? 'कुल अंक' : 'Total'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(result.subjectMarks ?? []).map((s, idx) => {
                      const subMax = (s.maxObjective ?? 50) + (s.maxSubjective ?? 50);
                      const subTot =
                        (Number(s.objectiveMarks) || 0) + (Number(s.subjectiveMarks) || 0);
                      return (
                        <tr key={idx} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-4 font-bold text-slate-900">{s.subject}</td>
                          <td className="py-2.5 px-3 text-center font-mono tabular-nums text-slate-500">
                            {subMax}
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono tabular-nums font-bold text-[#28157A]">
                            {s.objectiveMarks}
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono tabular-nums font-bold text-indigo-700">
                            {s.subjectiveMarks}
                          </td>
                          <td className="py-2.5 px-4 text-center font-mono tabular-nums font-extrabold text-slate-900">
                            {subTot}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="bg-amber-50 border-t-2 border-amber-300 font-extrabold text-slate-900">
                      <td className="py-3 px-4">{isHi ? 'महायोग (GRAND TOTAL)' : 'GRAND TOTAL'}</td>
                      <td className="py-3 px-3 text-center font-mono tabular-nums">
                        {summary.totalMax}
                      </td>
                      <td className="py-3 px-3 text-center font-mono tabular-nums text-[#28157A]">
                        {summary.totalObjective}
                      </td>
                      <td className="py-3 px-3 text-center font-mono tabular-nums text-indigo-700">
                        {summary.totalSubjective}
                      </td>
                      <td className="py-3 px-4 text-center font-mono tabular-nums text-emerald-800 text-base">
                        {summary.totalObtained}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Marksheet Bottom Actions */}
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
                  <span className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 font-mono tabular-nums text-slate-800">
                    Obj: {summary.totalObjective}/{summary.totalMaxObjective}
                  </span>
                  <span className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 font-mono tabular-nums text-slate-800">
                    Subj: {summary.totalSubjective}/{summary.totalMaxSubjective}
                  </span>
                  <span className="px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-900 font-mono tabular-nums">
                    {summary.totalObtained}/{summary.totalMax} ({summary.percentage}%)
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleShareStudentResult}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#28157A] bg-indigo-100 hover:bg-indigo-200 rounded-xl cursor-pointer whitespace-nowrap"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    {isHi ? 'शेयर करें' : 'Share'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('anspaper')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl cursor-pointer whitespace-nowrap"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" />
                    {isHi ? 'Ans Paper देखें' : 'View Ans Paper'}
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadBoardMarksheetHtml(result)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {isHi ? 'मार्कशीट डाउनलोड' : 'Download Marksheet'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ANSWER PAPER VIEW */}
          {viewMode === 'anspaper' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                <div>
                  <p className="text-xs font-extrabold text-emerald-900">
                    {result.studentName
                      ? `${result.studentName} (${result.rollNumber || ''}) — ${isHi ? 'जाँची हुई उत्तर पुस्तिका' : 'Checked Answer Paper'}`
                      : isHi
                        ? 'उत्तर पुस्तिका (Answer Paper)'
                        : 'Answer Paper'}
                  </p>
                  {result.answerPaperFileName && (
                    <p className="text-[11px] text-emerald-700 font-mono">{result.answerPaperFileName}</p>
                  )}
                </div>
                {hasAnsPaper && (
                  <button
                    type="button"
                    onClick={() =>
                      downloadOfflineResultAsset(
                        result.answerPaperUrl,
                        result.answerPaperFileName,
                        result,
                        result.answerPaperType === 'pdf' ? 'pdf' : 'photo'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {isHi ? 'Ans Paper डाउनलोड' : 'Download Ans Paper'}
                  </button>
                )}
              </div>

              {hasAnsPaper ? (
                result.answerPaperType === 'pdf' ? (
                  <iframe
                    src={result.answerPaperUrl}
                    title="Student Answer Paper PDF"
                    className="w-full h-[64vh] rounded-2xl border border-slate-200 bg-white"
                  />
                ) : (
                  <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-950/5 flex justify-center p-2">
                    <img
                      src={result.answerPaperUrl}
                      alt={`${result.studentName || result.titleEn} Answer Paper`}
                      className="max-h-[65vh] w-auto object-contain rounded-xl"
                    />
                  </div>
                )
              ) : (
                <div className="p-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-center space-y-2">
                  <FileCheck2 className="w-8 h-8 text-slate-400 mx-auto" />
                  <p className="text-sm font-bold text-slate-800">
                    {isHi
                      ? 'इस छात्र की उत्तर पुस्तिका (Answer Paper) अभी अपलोड नहीं हुई है।'
                      : 'No Answer Paper uploaded for this student yet.'}
                  </p>
                  <p className="text-xs text-slate-500">
                    {isHi
                      ? 'एडमिन पैनल में जाकर इस छात्र का Answer Paper (Photo या PDF) अपलोड किया जा सकता है।'
                      : 'Admin can upload the checked Answer Paper Photo or PDF from the Admin Panel.'}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* LEGACY / SHEET PHOTO VIEW */}
          {viewMode === 'photo' && result.photoUrl && (
            <div className="space-y-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    downloadOfflineResultAsset(result.photoUrl, result.photoFileName, result, 'photo')
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#28157A] bg-indigo-50 rounded-xl cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  {isHi ? 'फोटो डाउनलोड' : 'Download Photo'}
                </button>
              </div>
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-950/5 flex justify-center p-2">
                <img
                  src={result.photoUrl}
                  alt={result.titleEn}
                  className="max-h-[65vh] w-auto object-contain rounded-xl"
                />
              </div>
            </div>
          )}

          {/* LEGACY / SHEET PDF VIEW */}
          {viewMode === 'pdf' && (
            <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50">
              {result.pdfUrl ? (
                <iframe
                  src={result.pdfUrl}
                  title={result.titleEn}
                  className="w-full h-[62vh] bg-white"
                />
              ) : (
                <div className="p-8 text-center space-y-3">
                  <CheckCircle2 className="w-8 h-8 text-[#3B21A8] mx-auto" />
                  <p className="text-sm font-bold text-slate-900">
                    {result.pdfFileName || 'Board Marksheet Summary'}
                  </p>
                  <button
                    type="button"
                    onClick={() => downloadBoardMarksheetHtml(result)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {isHi ? 'मार्कशीट डाउनलोड करें' : 'Download Marksheet'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
