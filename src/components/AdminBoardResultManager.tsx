import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Eye,
  FileCheck2,
  Pencil,
  PlusCircle,
  Save,
  Search,
  Share2,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  LanguageMode,
  ManagedUser,
  OfflineExamResult,
  OfflineSubjectMark,
} from '../types/academy';
import {
  calculateBoardResultSummary,
  DEFAULT_CLASS10_SUBJECTS,
} from '../utils/boardResultCalc';
import { readPickedResultFile } from '../utils/offlineResultFile';
import {
  buildCategoryResultShareUrl,
  buildSingleResultShareText,
  buildSingleResultShareUrl,
  shareOrCopyResultLink,
} from '../utils/resultShare';
import { OfflineResultViewerModal } from './OfflineResultModals';

interface BulkStudentDraft {
  key: string;
  studentName: string;
  rollNumber: string;
  fatherName: string;
  subjects: OfflineSubjectMark[];
  answerPaperUrl: string;
  answerPaperFileName: string;
  answerPaperType: 'image' | 'pdf';
}

interface AdminBoardResultManagerProps {
  lang: LanguageMode;
  categories: string[];
  managedUsers: ManagedUser[];
  offlineResults: OfflineExamResult[];
  onAddOfflineResult: (res: OfflineExamResult) => void;
  onAddOfflineResultsBatch: (items: OfflineExamResult[]) => void;
  onUpdateOfflineResult: (res: OfflineExamResult) => void;
  onDeleteOfflineResult: (id: string) => void;
  onNotify: (msg: string) => void;
}

const PRIMARY_RESULT_CATEGORIES = ['Class 10', 'Class 12', 'Class 9', 'BPSC', 'UPSC', 'SSC'];

function getPresetSubjects(count: number): OfflineSubjectMark[] {
  const safeCount = Math.max(1, count);
  return Array.from({ length: safeCount }, (_, idx) => {
    const preset = DEFAULT_CLASS10_SUBJECTS[idx];
    if (preset) return { ...preset };
    return {
      subject: `विषय ${idx + 1} (Subject ${idx + 1})`,
      objectiveMarks: 0,
      subjectiveMarks: 0,
      maxObjective: 50,
      maxSubjective: 50,
    };
  });
}

function makeBlankDraft(
  templateSubjects: OfflineSubjectMark[],
  name = '',
  roll = ''
): BulkStudentDraft {
  return {
    key: `row-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    studentName: name,
    rollNumber: roll,
    fatherName: '',
    subjects: templateSubjects.map((s) => ({
      subject: s.subject,
      objectiveMarks: 0,
      subjectiveMarks: 0,
      maxObjective: s.maxObjective ?? 50,
      maxSubjective: s.maxSubjective ?? 50,
    })),
    answerPaperUrl: '',
    answerPaperFileName: '',
    answerPaperType: 'image',
  };
}

function syncDraftSubjectsWithTemplate(
  draftSubjects: OfflineSubjectMark[],
  templateSubjects: OfflineSubjectMark[]
): OfflineSubjectMark[] {
  return templateSubjects.map((tmpl, idx) => {
    const prev = draftSubjects[idx];
    const maxObj = Math.max(0, Number(tmpl.maxObjective ?? 50));
    const maxSub = Math.max(0, Number(tmpl.maxSubjective ?? 50));
    return {
      subject: tmpl.subject,
      objectiveMarks: prev ? Math.min(maxObj, Math.max(0, prev.objectiveMarks)) : 0,
      subjectiveMarks: prev ? Math.min(maxSub, Math.max(0, prev.subjectiveMarks)) : 0,
      maxObjective: maxObj,
      maxSubjective: maxSub,
    };
  });
}

export const AdminBoardResultManager: React.FC<AdminBoardResultManagerProps> = ({
  lang,
  categories,
  managedUsers,
  offlineResults,
  onAddOfflineResult,
  onAddOfflineResultsBatch,
  onUpdateOfflineResult,
  onDeleteOfflineResult,
  onNotify,
}) => {
  const isHi = lang === 'hi';
  const resultCategoryOptions = Array.from(
    new Set([...PRIMARY_RESULT_CATEGORIES, ...categories.filter(Boolean)])
  );
  const [entryMode, setEntryMode] = useState<'bulk' | 'single'>('bulk');

  // Common Exam metadata & configurable subjects (1, 2, 3, 4, 5+ subjects) for Bulk Upload
  const [bulkCategory, setBulkCategory] = useState('Class 10');
  const [bulkExamTitle, setBulkExamTitle] = useState('Class 10 परीक्षा रिजल्ट — 2026');
  const [bulkExamDate, setBulkExamDate] = useState('29 Nov 2026');
  const [bulkCenter, setBulkCenter] = useState('Class 10 Batch · Main Center');
  const [bulkTemplateSubjects, setBulkTemplateSubjects] = useState<OfflineSubjectMark[]>(() =>
    getPresetSubjects(1)
  );

  const [bulkRows, setBulkRows] = useState<BulkStudentDraft[]>(() => [
    makeBlankDraft(getPresetSubjects(1), '', ''),
    makeBlankDraft(getPresetSubjects(1), '', ''),
  ]);

  // Single Student Custom Entry
  const [singleCat, setSingleCat] = useState('Class 10');
  const [singleName, setSingleName] = useState('');
  const [singleRoll, setSingleRoll] = useState('');
  const [singleFather, setSingleFather] = useState('');
  const [singleTitle, setSingleTitle] = useState('Class 10 परीक्षा रिजल्ट — 2026');
  const [singleDate, setSingleDate] = useState('29 Nov 2026');
  const [singleCenter, setSingleCenter] = useState('Class 10 Batch');
  const [singleSubjects, setSingleSubjects] = useState<OfflineSubjectMark[]>(() =>
    getPresetSubjects(1)
  );
  const [singleAnsUrl, setSingleAnsUrl] = useState('');
  const [singleAnsName, setSingleAnsName] = useState('');
  const [singleAnsType, setSingleAnsType] = useState<'image' | 'pdf'>('image');

  // Directory Filter, Edit & Search & Preview state
  const [directoryCategory, setDirectoryCategory] = useState<string>('All');
  const [listSearch, setListSearch] = useState('');
  const [editingResult, setEditingResult] = useState<OfflineExamResult | null>(null);
  const [previewResult, setPreviewResult] = useState<{
    result: OfflineExamResult;
    tab: 'marksheet' | 'anspaper';
  } | null>(null);

  const handleSelectBulkCategory = (cat: string) => {
    const prevCat = bulkCategory;
    setBulkCategory(cat);
    if (!bulkExamTitle.trim() || bulkExamTitle.startsWith(prevCat) || bulkExamTitle.startsWith('कक्षा 10')) {
      setBulkExamTitle(`${cat} परीक्षा रिजल्ट — 2026`);
    }
    if (!bulkCenter.trim() || bulkCenter.startsWith(prevCat)) {
      setBulkCenter(`${cat} Batch · Main Center`);
    }
  };

  const handleSelectSingleCategory = (cat: string) => {
    const prevCat = singleCat;
    setSingleCat(cat);
    if (!singleTitle.trim() || singleTitle.startsWith(prevCat) || singleTitle.startsWith('कक्षा 10')) {
      setSingleTitle(`${cat} परीक्षा रिजल्ट — 2026`);
    }
    if (!singleCenter.trim() || singleCenter.startsWith(prevCat)) {
      setSingleCenter(`${cat} Batch`);
    }
  };

  const applyBulkTemplate = (nextTemplate: OfflineSubjectMark[]) => {
    setBulkTemplateSubjects(nextTemplate);
    setBulkRows((prev) =>
      prev.map((row) => ({
        ...row,
        subjects: syncDraftSubjectsWithTemplate(row.subjects, nextTemplate),
      }))
    );
  };

  const setBulkSubjectCount = (count: number) => {
    const next = Array.from({ length: count }, (_, idx) => {
      if (bulkTemplateSubjects[idx]) return { ...bulkTemplateSubjects[idx] };
      const fallback = DEFAULT_CLASS10_SUBJECTS[idx];
      return fallback
        ? { ...fallback }
        : {
            subject: `विषय ${idx + 1} (Subject ${idx + 1})`,
            objectiveMarks: 0,
            subjectiveMarks: 0,
            maxObjective: 50,
            maxSubjective: 50,
          };
    });
    applyBulkTemplate(next);
  };

  const loadAllRegisteredStudents = () => {
    const students = managedUsers.filter((u) => u.role === 'Student');
    if (students.length === 0) {
      setBulkRows([makeBlankDraft(bulkTemplateSubjects, '', '')]);
      return;
    }
    setBulkRows(
      students.map((st) => makeBlankDraft(bulkTemplateSubjects, st.name, st.rollNumber))
    );
    onNotify(
      isHi
        ? `${students.length} छात्रों की लिस्ट लोड हो गई! अब उनके अंक भरें।`
        : `Loaded ${students.length} students into the result sheet.`
    );
  };

  const updateBulkRow = (key: string, patch: Partial<BulkStudentDraft>) => {
    setBulkRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  };

  const updateBulkSubjectMark = (
    key: string,
    subIdx: number,
    field: 'objectiveMarks' | 'subjectiveMarks',
    val: number
  ) => {
    setBulkRows((prev) =>
      prev.map((r) => {
        if (r.key !== key) return r;
        const nextSubjects = r.subjects.map((sub, i) => {
          if (i !== subIdx) return sub;
          const cap =
            field === 'objectiveMarks'
              ? Math.max(0, Number(sub.maxObjective ?? 50))
              : Math.max(0, Number(sub.maxSubjective ?? 50));
          return { ...sub, [field]: Math.max(0, Math.min(cap, val)) };
        });
        return { ...r, subjects: nextSubjects };
      })
    );
  };

  const handleBulkAnsUpload = async (
    key: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const picked = await readPickedResultFile(file);
      const isPdf = file.type.includes('pdf') || file.name.toLowerCase().endsWith('.pdf');
      updateBulkRow(key, {
        answerPaperUrl: picked.url,
        answerPaperFileName: picked.fileName,
        answerPaperType: isPdf ? 'pdf' : 'image',
      });
      onNotify(
        isHi ? `Ans Paper जोड़ा गया: ${picked.fileName}` : `Answer Paper attached: ${picked.fileName}`
      );
    } catch (err) {
      onNotify(
        err instanceof Error
          ? err.message
          : isHi
            ? 'Ans Paper अपलोड करने में त्रुटि आई।'
            : 'Failed to attach Answer Paper.'
      );
    }
  };

  const handlePublishBulk = (e: React.FormEvent) => {
    e.preventDefault();
    const validRows = bulkRows.filter((r) => r.studentName.trim().length > 0);
    if (validRows.length === 0) {
      onNotify(isHi ? 'कृपया कम से कम एक छात्र का नाम लिखें।' : 'Enter at least one student name.');
      return;
    }

    const nowTs = Date.now();
    const created: OfflineExamResult[] = validRows.map((row, index) => {
      const cleanedSubjects = row.subjects.map((s, idx) => ({
        ...s,
        subject: s.subject.trim() || `Subject ${idx + 1}`,
      }));
      const sum = calculateBoardResultSummary(cleanedSubjects);
      return {
        id: `offres-${nowTs}-${index}`,
        studentName: row.studentName.trim(),
        rollNumber: row.rollNumber.trim() || `GD${Math.floor(10300 + Math.random() * 899)}`,
        fatherName: row.fatherName.trim() || undefined,
        division: sum.division,
        subjectMarks: cleanedSubjects,
        answerPaperUrl: row.answerPaperUrl || undefined,
        answerPaperFileName: row.answerPaperFileName || undefined,
        answerPaperType: row.answerPaperUrl ? row.answerPaperType : undefined,
        titleHi: bulkExamTitle.trim() || `${bulkCategory} परीक्षा रिजल्ट`,
        titleEn: bulkExamTitle.trim() || `${bulkCategory} Exam Result`,
        examCategory: bulkCategory,
        examDate: bulkExamDate.trim() || '29 Nov 2026',
        batchOrCenter: bulkCenter.trim() || undefined,
        uploadedBy: 'Admin',
        uploadedAt: 'Today',
      };
    });

    onAddOfflineResultsBatch(created);
    setBulkRows([
      makeBlankDraft(bulkTemplateSubjects, '', ''),
      makeBlankDraft(bulkTemplateSubjects, '', ''),
    ]);
    onNotify(
      isHi
        ? `${bulkCategory} Result में ${created.length} छात्रों के रिजल्ट सफलतापूर्वक अपलोड हो गए!`
        : `Published ${created.length} results under ${bulkCategory} Result!`
    );
  };

  const handlePublishSingle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!singleName.trim()) {
      onNotify(isHi ? 'कृपया छात्र का नाम लिखें।' : 'Please enter student name.');
      return;
    }
    const cleanedSubjects = singleSubjects.map((s, idx) => ({
      ...s,
      subject: s.subject.trim() || `Subject ${idx + 1}`,
    }));
    const sum = calculateBoardResultSummary(cleanedSubjects);
    onAddOfflineResult({
      id: `offres-${Date.now()}`,
      studentName: singleName.trim(),
      rollNumber: singleRoll.trim() || `GD${Math.floor(10300 + Math.random() * 899)}`,
      fatherName: singleFather.trim() || undefined,
      division: sum.division,
      subjectMarks: cleanedSubjects,
      answerPaperUrl: singleAnsUrl || undefined,
      answerPaperFileName: singleAnsName || undefined,
      answerPaperType: singleAnsUrl ? singleAnsType : undefined,
      titleHi: singleTitle.trim() || `${singleCat} परीक्षा रिजल्ट`,
      titleEn: singleTitle.trim() || `${singleCat} Exam Result`,
      examCategory: singleCat,
      examDate: singleDate.trim() || '29 Nov 2026',
      batchOrCenter: singleCenter.trim() || undefined,
      uploadedBy: 'Admin',
      uploadedAt: 'Today',
    });
    setSingleName('');
    setSingleRoll('');
    setSingleFather('');
    setSingleSubjects(singleSubjects.map((s) => ({ ...s, objectiveMarks: 0, subjectiveMarks: 0 })));
    setSingleAnsUrl('');
    setSingleAnsName('');
    onNotify(
      isHi
        ? `${singleCat} Result में छात्र का रिजल्ट अपलोड हो गया!`
        : `Uploaded result under ${singleCat} Result!`
    );
  };

  const singleSummary = calculateBoardResultSummary(singleSubjects);

  const q = listSearch.trim().toLowerCase();
  const filteredResults = offlineResults.filter((r) => {
    const catMatch = directoryCategory === 'All' || r.examCategory === directoryCategory;
    if (!catMatch) return false;
    if (!q) return true;
    return (
      (r.studentName ?? '').toLowerCase().includes(q) ||
      (r.fatherName ?? '').toLowerCase().includes(q) ||
      (r.rollNumber ?? '').toLowerCase().includes(q) ||
      r.titleHi.toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-white rounded-2xl border border-indigo-100 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-4 h-4 text-[#3B21A8]" />
            {isHi
              ? `सभी छात्रों का ऑफलाइन बोर्ड रिजल्ट चढ़ाएं (${offlineResults.length})`
              : `All Students Offline Board Result Manager (${offlineResults.length})`}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isHi
              ? 'पहले क्लास/परीक्षा चुनें (Class 10 Result, Class 12 Result, BPSC आदि), फिर विषय व सभी छात्रों के नंबर चढ़ाएं।'
              : 'Choose Class/Exam category first (Class 10 Result, Class 12 Result, etc.), then enter student marks & Ans Paper.'}
          </p>
        </div>

        <div className="inline-flex p-1 bg-slate-100 rounded-xl gap-1">
          <button
            type="button"
            onClick={() => setEntryMode('bulk')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer whitespace-nowrap ${
              entryMode === 'bulk'
                ? 'bg-[#28157A] text-white'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            {isHi ? 'एक साथ सभी छात्र (Bulk)' : 'All Students (Bulk)'}
          </button>
          <button
            type="button"
            onClick={() => setEntryMode('single')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer whitespace-nowrap ${
              entryMode === 'single'
                ? 'bg-[#28157A] text-white'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            {isHi ? 'एक छात्र (Single)' : 'Single Student'}
          </button>
        </div>
      </div>

      {/* MODE A: BULK ENTRY FOR ALL STUDENTS */}
      {entryMode === 'bulk' && (
        <form onSubmit={handlePublishBulk} className="space-y-4">
          {/* Clear Class / Category Picker */}
          <div className="p-4 rounded-2xl bg-indigo-50/70 border-2 border-indigo-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs sm:text-sm font-extrabold text-[#28157A]">
                {isHi
                  ? '1. किस क्लास / परीक्षा में रिजल्ट अपलोड करना है? चुनें:'
                  : '1. Select Class / Exam Category to Upload Into:'}
              </p>
              <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-900 text-xs font-extrabold">
                {isHi
                  ? `चयनित: ${bulkCategory} Result`
                  : `Selected: ${bulkCategory} Result`}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {resultCategoryOptions.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleSelectBulkCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                    bulkCategory === cat
                      ? 'bg-gradient-to-r from-[#28157A] to-[#4C2CE0] text-white border-transparent shadow-sm'
                      : 'bg-white text-slate-700 border-indigo-100 hover:border-[#3B21A8]'
                  }`}
                >
                  {cat} Result
                </button>
              ))}
            </div>

            <p className="text-[11px] font-semibold text-indigo-900">
              {isHi
                ? `नीचे अपलोड किए गए सभी छात्रों का रिजल्ट Home Page के "${bulkCategory} Result" टैब में दिखाई देगा।`
                : `All students added below will be published under "${bulkCategory} Result" on the Home & Result pages.`}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <input
                type="text"
                value={bulkExamTitle}
                onChange={(e) => setBulkExamTitle(e.target.value)}
                placeholder={isHi ? 'परीक्षा का नाम' : 'Exam Title'}
                className="px-3 py-2 text-xs bg-white border border-indigo-200 rounded-xl lg:col-span-2"
              />
              <select
                value={bulkCategory}
                onChange={(e) => handleSelectBulkCategory(e.target.value)}
                className="px-3 py-2 text-xs font-bold text-[#28157A] bg-white border border-indigo-200 rounded-xl"
              >
                {resultCategoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat} Result
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={bulkExamDate}
                onChange={(e) => setBulkExamDate(e.target.value)}
                placeholder="Date (29 Nov 2026)"
                className="px-3 py-2 text-xs bg-white border border-indigo-200 rounded-xl"
              />
            </div>

            {/* Subject Count Presets & Editable Subjects Structure */}
            <div className="p-3 rounded-xl bg-white border border-indigo-100 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#28157A]">
                  {isHi
                    ? `2. कितने विषय का टेस्ट है? (${bulkTemplateSubjects.length} Subject)`
                    : `2. Subjects Setup (${bulkTemplateSubjects.length})`}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setBulkSubjectCount(cnt)}
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border cursor-pointer ${
                        bulkTemplateSubjects.length === cnt
                          ? 'bg-[#28157A] text-white border-[#28157A]'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      {cnt} {cnt === 1 ? 'Subject' : 'Subjects'}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      applyBulkTemplate([
                        ...bulkTemplateSubjects,
                        {
                          subject: `विषय ${bulkTemplateSubjects.length + 1}`,
                          objectiveMarks: 0,
                          subjectiveMarks: 0,
                          maxObjective: 50,
                          maxSubjective: 50,
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-[#3B21A8] bg-indigo-50 hover:bg-indigo-100 rounded-lg cursor-pointer"
                  >
                    <PlusCircle className="w-3 h-3" />
                    {isHi ? 'विषय जोड़ें' : 'Add Subject'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {bulkTemplateSubjects.map((tmpl, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-12 gap-1.5 items-center bg-slate-50 p-1.5 rounded-lg border border-slate-200"
                  >
                    <input
                      type="text"
                      value={tmpl.subject}
                      onChange={(e) => {
                        const next = bulkTemplateSubjects.map((s, i) =>
                          i === idx ? { ...s, subject: e.target.value } : s
                        );
                        applyBulkTemplate(next);
                      }}
                      placeholder={`Subject ${idx + 1}`}
                      className="col-span-6 px-2 py-1 text-xs bg-white border border-slate-200 rounded font-semibold"
                    />
                    <div className="col-span-2">
                      <input
                        type="number"
                        min={0}
                        value={tmpl.maxObjective ?? 50}
                        onChange={(e) => {
                          const next = bulkTemplateSubjects.map((s, i) =>
                            i === idx
                              ? { ...s, maxObjective: Math.max(0, Number(e.target.value) || 0) }
                              : s
                          );
                          applyBulkTemplate(next);
                        }}
                        title="Max Objective Marks"
                        className="w-full px-1 py-1 text-xs font-mono text-center bg-white border border-slate-200 rounded"
                      />
                    </div>
                    <div className="col-span-3">
                      <input
                        type="number"
                        min={0}
                        value={tmpl.maxSubjective ?? 50}
                        onChange={(e) => {
                          const next = bulkTemplateSubjects.map((s, i) =>
                            i === idx
                              ? { ...s, maxSubjective: Math.max(0, Number(e.target.value) || 0) }
                              : s
                          );
                          applyBulkTemplate(next);
                        }}
                        title="Max Subjective Marks"
                        className="w-full px-1 py-1 text-xs font-mono text-center bg-white border border-slate-200 rounded"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={bulkTemplateSubjects.length <= 1}
                      onClick={() =>
                        applyBulkTemplate(bulkTemplateSubjects.filter((_, i) => i !== idx))
                      }
                      className="col-span-1 p-1 text-rose-500 hover:bg-rose-50 disabled:opacity-30 rounded flex justify-center cursor-pointer"
                      title="Remove Subject"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-slate-400">
                {isHi
                  ? 'प्रत्येक विषय में: विषय का नाम | Max Objective | Max Subjective सेट करें।'
                  : 'Columns: Subject Name | Max Objective | Max Subjective.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                type="text"
                value={bulkCenter}
                onChange={(e) => setBulkCenter(e.target.value)}
                placeholder="Batch / Center"
                className="px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-xl flex-1 min-w-[200px]"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={loadAllRegisteredStudents}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#28157A] bg-white border border-indigo-300 hover:bg-indigo-100 rounded-xl cursor-pointer whitespace-nowrap"
                >
                  <Users className="w-3.5 h-3.5" />
                  {isHi ? 'सभी पंजीकृत छात्र लोड करें' : 'Load All Students'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setBulkRows((prev) => [
                      ...prev,
                      makeBlankDraft(bulkTemplateSubjects, '', ''),
                    ])
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#3B21A8] rounded-xl cursor-pointer whitespace-nowrap"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  {isHi ? '+ छात्र जोड़ें' : '+ Add Student Row'}
                </button>
              </div>
            </div>
          </div>

          {/* Multi-student entry cards */}
          <div className="space-y-3">
            {bulkRows.map((row, rowIdx) => {
              const rowSum = calculateBoardResultSummary(row.subjects);
              return (
                <div
                  key={row.key}
                  className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#28157A]">
                      #{rowIdx + 1} {row.studentName || (isHi ? 'नया छात्र' : 'New Student')} ·{' '}
                      <span className="text-indigo-600">{bulkCategory}</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 tabular-nums">
                        Obj {rowSum.totalObjective} + Subj {rowSum.totalSubjective} ={' '}
                        {rowSum.totalObtained}/{rowSum.totalMax} ({rowSum.division})
                      </span>
                      {bulkRows.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setBulkRows((prev) => prev.filter((r) => r.key !== row.key))
                          }
                          className="p-1 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                          title="Remove row"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      value={row.studentName}
                      onChange={(e) => updateBulkRow(row.key, { studentName: e.target.value })}
                      placeholder={isHi ? 'छात्र का नाम *' : 'Student Name *'}
                      className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl font-semibold"
                    />
                    <input
                      type="text"
                      value={row.rollNumber}
                      onChange={(e) => updateBulkRow(row.key, { rollNumber: e.target.value })}
                      placeholder="Roll No. (GD...)"
                      className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl font-mono"
                    />
                    <input
                      type="text"
                      value={row.fatherName}
                      onChange={(e) => updateBulkRow(row.key, { fatherName: e.target.value })}
                      placeholder={isHi ? 'पिता का नाम *' : "Father's Name *"}
                      className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl"
                    />
                    <label className="flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-xl cursor-pointer truncate">
                      <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {row.answerPaperFileName ||
                          (isHi ? 'Ans Paper (Photo/PDF)' : 'Upload Ans Paper')}
                      </span>
                      <input
                        type="file"
                        accept="image/*,application/pdf,.pdf"
                        onChange={(e) => handleBulkAnsUpload(row.key, e)}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Configured Subjects Obj + Subj grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {row.subjects.map((sub, subIdx) => (
                      <div
                        key={subIdx}
                        className="p-2 rounded-xl bg-white border border-slate-200 space-y-1.5"
                      >
                        <p className="text-[11px] font-bold text-slate-800 truncate">
                          {sub.subject}
                        </p>
                        <div className="grid grid-cols-2 gap-1.5">
                          <div>
                            <label className="block text-[9px] text-slate-500 font-semibold">
                              Obj (/{sub.maxObjective ?? 50})
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={sub.maxObjective ?? 50}
                              value={sub.objectiveMarks}
                              onChange={(e) =>
                                updateBulkSubjectMark(
                                  row.key,
                                  subIdx,
                                  'objectiveMarks',
                                  Number(e.target.value) || 0
                                )
                              }
                              className="w-full px-1.5 py-1 text-xs font-mono text-center bg-slate-50 border border-slate-200 rounded"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] text-slate-500 font-semibold">
                              Subj (/{sub.maxSubjective ?? 50})
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={sub.maxSubjective ?? 50}
                              value={sub.subjectiveMarks}
                              onChange={(e) =>
                                updateBulkSubjectMark(
                                  row.key,
                                  subIdx,
                                  'subjectiveMarks',
                                  Number(e.target.value) || 0
                                )
                              }
                              className="w-full px-1.5 py-1 text-xs font-mono text-center bg-slate-50 border border-slate-200 rounded"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl shadow cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            {isHi
              ? `${bulkCategory} Result में सभी छात्रों के रिजल्ट पब्लिश करें`
              : `Publish All Student Results to ${bulkCategory} Result`}
          </button>
        </form>
      )}

      {/* MODE B: SINGLE STUDENT CUSTOM SUBJECTS */}
      {entryMode === 'single' && (
        <form
          onSubmit={handlePublishSingle}
          className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200"
        >
          {/* Clear Class / Category Picker */}
          <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-[#28157A]">
                {isHi
                  ? 'किस क्लास / परीक्षा में रिजल्ट अपलोड करना है? चुनें:'
                  : 'Select Class / Exam Category:'}
              </p>
              <span className="px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-900 text-[11px] font-extrabold">
                {singleCat} Result
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {resultCategoryOptions.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleSelectSingleCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                    singleCat === cat
                      ? 'bg-gradient-to-r from-[#28157A] to-[#4C2CE0] text-white border-transparent shadow-xs'
                      : 'bg-white text-slate-700 border-indigo-100 hover:border-[#3B21A8]'
                  }`}
                >
                  {cat} Result
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={singleName}
              onChange={(e) => setSingleName(e.target.value)}
              placeholder={isHi ? 'छात्र का नाम *' : 'Student Name *'}
              className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              value={singleRoll}
              onChange={(e) => setSingleRoll(e.target.value)}
              placeholder="Roll Number (e.g. GD10250)"
              className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl font-mono"
            />
            <input
              type="text"
              value={singleFather}
              onChange={(e) => setSingleFather(e.target.value)}
              placeholder={isHi ? 'पिता का नाम *' : "Father's Name *"}
              className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              value={singleTitle}
              onChange={(e) => setSingleTitle(e.target.value)}
              placeholder="Exam Name"
              className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl sm:col-span-2"
            />
            <select
              value={singleCat}
              onChange={(e) => handleSelectSingleCategory(e.target.value)}
              className="px-3 py-2 text-xs font-bold text-[#28157A] bg-white border border-slate-200 rounded-xl"
            >
              {resultCategoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat} Result
                </option>
              ))}
            </select>
            <input
              type="text"
              value={singleDate}
              onChange={(e) => setSingleDate(e.target.value)}
              placeholder="Exam Date"
              className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              value={singleCenter}
              onChange={(e) => setSingleCenter(e.target.value)}
              placeholder="Batch / Center"
              className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl sm:col-span-2"
            />
          </div>

          <div className="bg-white rounded-xl border border-indigo-100 p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#28157A]">
              <span>
                {isHi
                  ? `विषयवार अंक (${singleSubjects.length} Subject)`
                  : `Subject Marks (${singleSubjects.length})`}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {[1, 2, 3, 5].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setSingleSubjects(getPresetSubjects(cnt))}
                    className={`px-2 py-0.5 text-[11px] font-bold rounded border cursor-pointer ${
                      singleSubjects.length === cnt
                        ? 'bg-[#28157A] text-white border-[#28157A]'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {cnt} Subj
                  </button>
                ))}
                <span className="font-mono text-emerald-700 ml-1">
                  Total: {singleSummary.totalObtained}/{singleSummary.totalMax}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-1.5 text-[10px] font-bold text-slate-400 px-1">
              <div className="col-span-4">{isHi ? 'विषय' : 'Subject'}</div>
              <div className="col-span-2 text-center">Obj</div>
              <div className="col-span-1 text-center">Max</div>
              <div className="col-span-2 text-center">Subj</div>
              <div className="col-span-2 text-center">Max</div>
              <div className="col-span-1" />
            </div>

            {singleSubjects.map((sub, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                <input
                  type="text"
                  value={sub.subject}
                  onChange={(e) =>
                    setSingleSubjects((prev) =>
                      prev.map((s, i) => (i === idx ? { ...s, subject: e.target.value } : s))
                    )
                  }
                  className="col-span-4 px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg font-semibold"
                />
                <input
                  type="number"
                  min={0}
                  max={sub.maxObjective ?? 50}
                  value={sub.objectiveMarks}
                  onChange={(e) =>
                    setSingleSubjects((prev) =>
                      prev.map((s, i) =>
                        i === idx
                          ? { ...s, objectiveMarks: Math.max(0, Number(e.target.value) || 0) }
                          : s
                      )
                    )
                  }
                  className="col-span-2 px-1 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg font-mono text-center"
                />
                <input
                  type="number"
                  min={0}
                  value={sub.maxObjective ?? 50}
                  onChange={(e) =>
                    setSingleSubjects((prev) =>
                      prev.map((s, i) =>
                        i === idx
                          ? { ...s, maxObjective: Math.max(0, Number(e.target.value) || 0) }
                          : s
                      )
                    )
                  }
                  className="col-span-1 px-1 py-1.5 text-[11px] bg-indigo-50/50 border border-indigo-100 rounded-lg font-mono text-center"
                />
                <input
                  type="number"
                  min={0}
                  max={sub.maxSubjective ?? 50}
                  value={sub.subjectiveMarks}
                  onChange={(e) =>
                    setSingleSubjects((prev) =>
                      prev.map((s, i) =>
                        i === idx
                          ? { ...s, subjectiveMarks: Math.max(0, Number(e.target.value) || 0) }
                          : s
                      )
                    )
                  }
                  className="col-span-2 px-1 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg font-mono text-center"
                />
                <input
                  type="number"
                  min={0}
                  value={sub.maxSubjective ?? 50}
                  onChange={(e) =>
                    setSingleSubjects((prev) =>
                      prev.map((s, i) =>
                        i === idx
                          ? { ...s, maxSubjective: Math.max(0, Number(e.target.value) || 0) }
                          : s
                      )
                    )
                  }
                  className="col-span-2 px-1 py-1.5 text-[11px] bg-indigo-50/50 border border-indigo-100 rounded-lg font-mono text-center"
                />
                <button
                  type="button"
                  disabled={singleSubjects.length <= 1}
                  onClick={() => setSingleSubjects((prev) => prev.filter((_, i) => i !== idx))}
                  className="col-span-1 p-1 text-rose-500 hover:bg-rose-50 disabled:opacity-30 rounded flex justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setSingleSubjects((prev) => [
                  ...prev,
                  {
                    subject: `विषय ${prev.length + 1} (Subject ${prev.length + 1})`,
                    objectiveMarks: 0,
                    subjectiveMarks: 0,
                    maxObjective: 50,
                    maxSubjective: 50,
                  },
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-bold text-[#3B21A8] cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              {isHi ? '+ विषय जोड़ें' : '+ Add Subject'}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[220px]">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-xl cursor-pointer">
                <FileCheck2 className="w-4 h-4" />
                <span>
                  {singleAnsName ||
                    (isHi ? 'Ans Paper अपलोड करें (Photo / PDF)' : 'Upload Answer Paper (Photo/PDF)')}
                </span>
                <input
                  type="file"
                  accept="image/*,application/pdf,.pdf"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (!file) return;
                    try {
                      const picked = await readPickedResultFile(file);
                      const isPdf = file.type.includes('pdf') || file.name.toLowerCase().endsWith('.pdf');
                      setSingleAnsUrl(picked.url);
                      setSingleAnsName(picked.fileName);
                      setSingleAnsType(isPdf ? 'pdf' : 'image');
                      onNotify(isHi ? `फ़ाइल चुनी गई: ${picked.fileName}` : `File ready: ${picked.fileName}`);
                    } catch (err) {
                      onNotify(
                        err instanceof Error
                          ? err.message
                          : isHi
                            ? 'फ़ाइल अपलोड करने में त्रुटि आई।'
                            : 'Failed to read file.'
                      );
                    }
                  }}
                  className="hidden"
                />
              </label>
              <input
                type="url"
                value={singleAnsUrl.startsWith('data:') ? '' : singleAnsUrl}
                onChange={(e) => {
                  const val = e.target.value;
                  setSingleAnsUrl(val);
                  if (val.trim()) {
                    setSingleAnsName('External PDF / Drive Link');
                    setSingleAnsType('pdf');
                  } else if (singleAnsName === 'External PDF / Drive Link') {
                    setSingleAnsName('');
                  }
                }}
                placeholder={isHi ? 'या Google Drive / PDF लिंक पेस्ट करें' : 'Or paste PDF / Drive link'}
                className="flex-1 min-w-[180px] px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              {isHi ? `${singleCat} Result में पब्लिश करें` : `Publish to ${singleCat} Result`}
            </button>
          </div>
        </form>
      )}

      {/* EDIT EXISTING STUDENT RESULT (Supports Category Change + 1, 2, 3, 5+ Subjects) */}
      {editingResult && (
        <div className="p-4 bg-indigo-50/70 rounded-2xl border border-indigo-200 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-[#28157A]">
              {isHi
                ? `रिजल्ट एडिट करें: ${editingResult.studentName || editingResult.titleHi}`
                : `Edit Result: ${editingResult.studentName || editingResult.titleEn}`}
            </h3>
            <button type="button" onClick={() => setEditingResult(null)} className="p-1 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {resultCategoryOptions.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setEditingResult({ ...editingResult, examCategory: cat })}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border cursor-pointer ${
                  editingResult.examCategory === cat
                    ? 'bg-[#28157A] text-white border-[#28157A]'
                    : 'bg-white text-slate-700 border-indigo-100'
                }`}
              >
                {cat} Result
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              value={editingResult.studentName ?? ''}
              onChange={(e) => setEditingResult({ ...editingResult, studentName: e.target.value })}
              placeholder={isHi ? 'छात्र का नाम' : 'Student Name'}
              className="px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg font-semibold"
            />
            <input
              type="text"
              value={editingResult.fatherName ?? ''}
              onChange={(e) => setEditingResult({ ...editingResult, fatherName: e.target.value })}
              placeholder={isHi ? 'पिता का नाम' : "Father's Name"}
              className="px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg"
            />
            <input
              type="text"
              value={editingResult.rollNumber ?? ''}
              onChange={(e) => setEditingResult({ ...editingResult, rollNumber: e.target.value })}
              placeholder="Roll Number"
              className="px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg font-mono"
            />
            <select
              value={editingResult.examCategory}
              onChange={(e) => setEditingResult({ ...editingResult, examCategory: e.target.value })}
              className="px-3 py-1.5 text-xs font-bold bg-white border border-indigo-200 rounded-lg"
            >
              {resultCategoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat} Result
                </option>
              ))}
            </select>
            <input
              type="text"
              value={editingResult.titleHi}
              onChange={(e) =>
                setEditingResult({
                  ...editingResult,
                  titleHi: e.target.value,
                  titleEn: e.target.value,
                })
              }
              placeholder="Exam Title"
              className="px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg sm:col-span-2"
            />
          </div>

          <div className="bg-white rounded-xl border border-indigo-100 p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#28157A]">
                {isHi
                  ? `विषय संपादित करें (${editingResult.subjectMarks?.length ?? 0} Subject)`
                  : `Edit Subjects (${editingResult.subjectMarks?.length ?? 0})`}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {[1, 2, 3, 5].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() =>
                      setEditingResult((prev) =>
                        prev
                          ? {
                              ...prev,
                              subjectMarks: Array.from({ length: cnt }, (_, idx) => {
                                const existing = prev.subjectMarks?.[idx];
                                if (existing) return existing;
                                const preset = DEFAULT_CLASS10_SUBJECTS[idx];
                                return preset
                                  ? { ...preset }
                                  : {
                                      subject: `विषय ${idx + 1}`,
                                      objectiveMarks: 0,
                                      subjectiveMarks: 0,
                                      maxObjective: 50,
                                      maxSubjective: 50,
                                    };
                              }),
                            }
                          : prev
                      )
                    }
                    className={`px-2 py-0.5 text-[11px] font-bold rounded border cursor-pointer ${
                      (editingResult.subjectMarks?.length ?? 0) === cnt
                        ? 'bg-[#28157A] text-white border-[#28157A]'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {cnt} Subj
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setEditingResult((prev) =>
                      prev
                        ? {
                            ...prev,
                            subjectMarks: [
                              ...(prev.subjectMarks ?? []),
                              {
                                subject: `विषय ${(prev.subjectMarks?.length ?? 0) + 1}`,
                                objectiveMarks: 0,
                                subjectiveMarks: 0,
                                maxObjective: 50,
                                maxSubjective: 50,
                              },
                            ],
                          }
                        : prev
                    )
                  }
                  className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold text-[#3B21A8] bg-indigo-50 rounded cursor-pointer"
                >
                  <PlusCircle className="w-3 h-3" />
                  {isHi ? 'विषय जोड़ें' : 'Add'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-1.5 text-[10px] font-bold text-slate-400 px-1">
              <div className="col-span-4">{isHi ? 'विषय' : 'Subject'}</div>
              <div className="col-span-2 text-center">Obj</div>
              <div className="col-span-1 text-center">Max</div>
              <div className="col-span-2 text-center">Subj</div>
              <div className="col-span-2 text-center">Max</div>
              <div className="col-span-1" />
            </div>

            {(editingResult.subjectMarks ?? []).map((sub, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                <input
                  type="text"
                  value={sub.subject}
                  onChange={(e) =>
                    setEditingResult((prev) =>
                      prev
                        ? {
                            ...prev,
                            subjectMarks: prev.subjectMarks?.map((s, i) =>
                              i === idx ? { ...s, subject: e.target.value } : s
                            ),
                          }
                        : prev
                    )
                  }
                  className="col-span-4 px-2 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg font-semibold"
                />
                <input
                  type="number"
                  min={0}
                  max={sub.maxObjective ?? 50}
                  value={sub.objectiveMarks}
                  onChange={(e) =>
                    setEditingResult((prev) =>
                      prev
                        ? {
                            ...prev,
                            subjectMarks: prev.subjectMarks?.map((s, i) =>
                              i === idx
                                ? { ...s, objectiveMarks: Math.max(0, Number(e.target.value) || 0) }
                                : s
                            ),
                          }
                        : prev
                    )
                  }
                  className="col-span-2 px-1 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg font-mono text-center"
                />
                <input
                  type="number"
                  min={0}
                  value={sub.maxObjective ?? 50}
                  onChange={(e) =>
                    setEditingResult((prev) =>
                      prev
                        ? {
                            ...prev,
                            subjectMarks: prev.subjectMarks?.map((s, i) =>
                              i === idx
                                ? { ...s, maxObjective: Math.max(0, Number(e.target.value) || 0) }
                                : s
                            ),
                          }
                        : prev
                    )
                  }
                  className="col-span-1 px-1 py-1 text-[11px] bg-indigo-50/50 border border-indigo-100 rounded-lg font-mono text-center"
                />
                <input
                  type="number"
                  min={0}
                  max={sub.maxSubjective ?? 50}
                  value={sub.subjectiveMarks}
                  onChange={(e) =>
                    setEditingResult((prev) =>
                      prev
                        ? {
                            ...prev,
                            subjectMarks: prev.subjectMarks?.map((s, i) =>
                              i === idx
                                ? { ...s, subjectiveMarks: Math.max(0, Number(e.target.value) || 0) }
                                : s
                            ),
                          }
                        : prev
                    )
                  }
                  className="col-span-2 px-1 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg font-mono text-center"
                />
                <input
                  type="number"
                  min={0}
                  value={sub.maxSubjective ?? 50}
                  onChange={(e) =>
                    setEditingResult((prev) =>
                      prev
                        ? {
                            ...prev,
                            subjectMarks: prev.subjectMarks?.map((s, i) =>
                              i === idx
                                ? { ...s, maxSubjective: Math.max(0, Number(e.target.value) || 0) }
                                : s
                            ),
                          }
                        : prev
                    )
                  }
                  className="col-span-2 px-1 py-1 text-[11px] bg-indigo-50/50 border border-indigo-100 rounded-lg font-mono text-center"
                />
                <button
                  type="button"
                  disabled={(editingResult.subjectMarks?.length ?? 0) <= 1}
                  onClick={() =>
                    setEditingResult((prev) =>
                      prev
                        ? {
                            ...prev,
                            subjectMarks: prev.subjectMarks?.filter((_, i) => i !== idx),
                          }
                        : prev
                    )
                  }
                  className="col-span-1 p-1 text-rose-500 hover:bg-rose-50 disabled:opacity-30 rounded flex justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-emerald-300 rounded-lg text-xs font-bold text-emerald-800 cursor-pointer">
              <FileCheck2 className="w-3.5 h-3.5" />
              <span>
                {editingResult.answerPaperFileName ||
                  (isHi ? 'Ans Paper बदलें / अपलोड करें' : 'Replace / Upload Ans Paper')}
              </span>
              <input
                type="file"
                accept="image/*,application/pdf,.pdf"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  try {
                    const picked = await readPickedResultFile(file);
                    const isPdf = file.type.includes('pdf') || file.name.toLowerCase().endsWith('.pdf');
                    setEditingResult((prev) =>
                      prev
                        ? {
                            ...prev,
                            answerPaperUrl: picked.url,
                            answerPaperFileName: picked.fileName,
                            answerPaperType: isPdf ? 'pdf' : 'image',
                          }
                        : prev
                    );
                    onNotify(isHi ? `फ़ाइल चुनी गई: ${picked.fileName}` : `File ready: ${picked.fileName}`);
                  } catch (err) {
                    onNotify(
                      err instanceof Error
                        ? err.message
                        : isHi
                          ? 'फ़ाइल अपलोड करने में त्रुटि आई।'
                          : 'Failed to read file.'
                    );
                  }
                }}
                className="hidden"
              />
            </label>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  const updatedSum = calculateBoardResultSummary(editingResult.subjectMarks ?? []);
                  onUpdateOfflineResult({
                    ...editingResult,
                    division: editingResult.subjectMarks?.length
                      ? updatedSum.division
                      : editingResult.division,
                  });
                  setEditingResult(null);
                  onNotify(isHi ? 'बोर्ड रिजल्ट अपडेट हो गया!' : 'Board result updated!');
                }}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-bold text-white bg-emerald-600 rounded-lg cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditingResult(null)}
                className="px-3 py-1.5 text-xs font-bold text-slate-600 bg-white rounded-lg cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EXISTING RESULTS CATEGORY FILTER + SEARCH + DIRECTORY */}
      <div className="space-y-3 pt-2 border-t border-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold text-slate-800">
            {isHi
              ? `पब्लिश किए गए रिजल्ट (${filteredResults.length})`
              : `Published Results (${filteredResults.length})`}
          </p>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={async () => {
                const catLabel = directoryCategory === 'All' ? 'All' : directoryCategory;
                const url = buildCategoryResultShareUrl(catLabel);
                const res = await shareOrCopyResultLink({
                  title: `GYAN DHARA — ${catLabel === 'All' ? 'All' : catLabel} Result`,
                  text: `GYAN DHARA ${catLabel === 'All' ? '' : `${catLabel} `}रिजल्ट देखें — एक क्लिक में खोलें:`,
                  url,
                });
                if (res !== 'failed') {
                  onNotify(
                    isHi
                      ? `${catLabel === 'All' ? 'सभी रिजल्ट' : `${catLabel} Result`} का लिंक कॉपी हो गया — एक क्लिक में खुलेगा!`
                      : `Share link copied for ${catLabel} Result!`
                  );
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl cursor-pointer whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5" />
              {isHi ? 'लिस्ट शेयर लिंक' : 'Share List'}
            </button>
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={listSearch}
                onChange={(e) => setListSearch(e.target.value)}
                placeholder={isHi ? 'छात्र का नाम / रोल नं. खोजें...' : 'Search student name / roll...'}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>
        </div>

        {/* Filter directory by Category Tabs matching Home Page */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setDirectoryCategory('All')}
            className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border cursor-pointer ${
              directoryCategory === 'All'
                ? 'bg-[#28157A] text-white border-[#28157A]'
                : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            {isHi ? `सभी Result (${offlineResults.length})` : `All (${offlineResults.length})`}
          </button>
          {resultCategoryOptions.map((cat) => {
            const cnt = offlineResults.filter((r) => r.examCategory === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setDirectoryCategory(cat)}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border cursor-pointer ${
                  directoryCategory === cat
                    ? 'bg-[#28157A] text-white border-[#28157A]'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                {cat} Result ({cnt})
              </button>
            );
          })}
        </div>

        <div className="divide-y divide-slate-100">
          {filteredResults.map((item) => {
            const hasMarks = Boolean(item.subjectMarks && item.subjectMarks.length > 0);
            const sum = hasMarks
              ? calculateBoardResultSummary(item.subjectMarks, item.division)
              : null;
            return (
              <div key={item.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-100 text-[#28157A] rounded-md">
                      {item.examCategory} Result
                    </span>
                    <span className="text-sm font-extrabold text-[#28157A]">
                      {item.studentName || item.titleHi}
                    </span>
                    {item.fatherName && (
                      <span className="text-[11px] text-slate-500">({item.fatherName})</span>
                    )}
                    {sum && (
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-800 rounded-md">
                        {item.subjectMarks?.length} Subj · {sum.totalObtained}/{sum.totalMax} (
                        {sum.division})
                      </span>
                    )}
                    {item.answerPaperUrl && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700">
                        <CheckCircle2 className="w-3 h-3" /> Ans Paper
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {item.examDate} · {item.titleHi}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewResult({ result: item, tab: hasMarks ? 'marksheet' : 'anspaper' })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {isHi ? 'देखें' : 'View'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const url = buildSingleResultShareUrl(item);
                      const text = buildSingleResultShareText(item);
                      const outcome = await shareOrCopyResultLink({
                        title: `${item.studentName || item.titleHi} — Result`,
                        text,
                        url,
                      });
                      if (outcome !== 'failed') {
                        onNotify(
                          isHi
                            ? `${item.studentName || 'छात्र'} का रिजल्ट लिंक कॉपी हो गया — एक क्लिक में खुलेगा!`
                            : `Share link copied for ${item.studentName || 'student'}!`
                        );
                      }
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 rounded-lg cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    {isHi ? 'शेयर' : 'Share'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingResult(item)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-[#3B21A8] bg-indigo-50 rounded-lg cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteOfflineResult(item.id);
                      onNotify(isHi ? 'ऑफलाइन रिजल्ट हटाया गया' : 'Offline result deleted');
                    }}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {previewResult && (
        <OfflineResultViewerModal
          lang={lang}
          result={previewResult.result}
          initialTab={previewResult.tab}
          onClose={() => setPreviewResult(null)}
        />
      )}
    </div>
  );
};
