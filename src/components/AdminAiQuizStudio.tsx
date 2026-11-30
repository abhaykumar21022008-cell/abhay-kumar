import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  Loader2,
  Pencil,
  PlusCircle,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { LanguageMode, McqQuestion } from '../types/academy';

interface AdminAiQuizStudioProps {
  lang: LanguageMode;
  categories: string[];
  onUploadMcqsBatch: (items: McqQuestion[]) => Promise<void> | void;
  onNotify: (msg: string) => void;
}

interface DraftAiMcq {
  tempId: string;
  selected: boolean;
  questionHi: string;
  questionEn: string;
  options: { hi: string; en: string }[];
  correctIndex: number;
  explanationHi: string;
  explanationEn: string;
  subject: string;
  examCategory: string;
  quizDate: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

function getTodayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const AdminAiQuizStudio: React.FC<AdminAiQuizStudioProps> = ({
  lang,
  categories,
  onUploadMcqsBatch,
  onNotify,
}) => {
  const isHi = lang === 'hi';
  const [prompt, setPrompt] = useState('');
  const [examCategory, setExamCategory] = useState(categories[0] || 'Class 10');
  const [subject, setSubject] = useState('');
  const [quizDate, setQuizDate] = useState(getTodayIso());
  const [countInput, setCountInput] = useState('10');
  const [difficulty, setDifficulty] = useState<'Mixed' | 'Easy' | 'Medium' | 'Hard'>('Mixed');
  const [useWebSearch, setUseWebSearch] = useState(true);

  const [generating, setGenerating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [fallbackNote, setFallbackNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [drafts, setDrafts] = useState<DraftAiMcq[]>([]);
  const [sources, setSources] = useState<Array<{ title: string; uri: string }>>([]);
  const [editingTempId, setEditingTempId] = useState<string | null>(null);

  const presets = [
    {
      labelHi: 'Class 10 विज्ञान (रासायनिक अभिक्रिया)',
      prompt: 'Class 10 Bihar Board Science Chapter 1 Chemical Reactions and Equations ke important board MCQ',
      cat: 'Class 10',
      sub: 'Science',
    },
    {
      labelHi: 'Class 10 गणित (त्रिकोणमिति व द्विघात)',
      prompt: 'Class 10 Board Maths Trigonometry aur Quadratic Equation ke objective board MCQ',
      cat: 'Class 10',
      sub: 'Mathematics',
    },
    {
      labelHi: 'Class 10 सामाजिक विज्ञान (इतिहास)',
      prompt: 'Class 10 Social Science Bharat me Rashtravad aur Champaran Satyagraha ke important MCQ',
      cat: 'Class 10',
      sub: 'Social Science',
    },
    {
      labelHi: 'BPSC बिहार स्पेशल व करंट अफेयर्स',
      prompt: 'BPSC aur Bihar Police ke liye Bihar Special GK, Nadiyan, Itihas aur Samvidhan ke mahatvapurna MCQ',
      cat: 'BPSC',
      sub: 'General Studies',
    },
  ];

  const handleGenerateWithAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setErrorMsg(isHi ? 'कृपया बताएं कि किस विषय या अध्याय के प्रश्न चाहिए।' : 'Please enter what topic/questions you want.');
      return;
    }

    const totalWanted = Math.max(1, Math.min(100, Math.trunc(Number(countInput) || 10)));
    const BATCH_LIMIT = 20;
    const totalBatches = Math.ceil(totalWanted / BATCH_LIMIT);

    setGenerating(true);
    setErrorMsg('');
    setFallbackNote('');
    setSources([]);

    const collected: DraftAiMcq[] = [];
    const collectedSources: Array<{ title: string; uri: string }> = [];
    const seenUris = new Set<string>();

    try {
      for (let b = 0; b < totalBatches; b++) {
        const remaining = totalWanted - collected.length;
        const batchCount = Math.min(BATCH_LIMIT, remaining);
        if (batchCount <= 0) break;

        setProgressText(
          isHi
            ? `AI प्रश्न खोज रहा है... बैच ${b + 1}/${totalBatches} (${collected.length}/${totalWanted} तैयार)`
            : `AI searching & crafting MCQs... Batch ${b + 1}/${totalBatches} (${collected.length}/${totalWanted} ready)`
        );

        const res = await fetch('/api/ai/generate-mcqs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: prompt.trim(),
            examCategory,
            subject: subject.trim(),
            count: batchCount,
            difficulty,
            useWebSearch,
            batchNumber: b + 1,
            totalBatches,
            avoidQuestions: collected.slice(-30).map((q) => q.questionHi),
          }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          questions?: Array<{
            tempId?: string;
            questionHi: string;
            questionEn: string;
            options: { hi: string; en: string }[];
            correctIndex: number;
            explanationHi: string;
            explanationEn: string;
            subject: string;
            difficulty?: 'Easy' | 'Medium' | 'Hard';
          }>;
          sources?: Array<{ title: string; uri: string }>;
          fallbackNote?: string;
          error?: string;
        };

        if (!res.ok) {
          throw new Error(data.error || `AI request failed (${res.status})`);
        }

        if (data.fallbackNote) {
          setFallbackNote(data.fallbackNote);
        }

        const batchItems = (data.questions || []).map((q, idx) => ({
          tempId: q.tempId || `ai-${Date.now()}-${b}-${idx}`,
          selected: true,
          questionHi: q.questionHi,
          questionEn: q.questionEn,
          options: q.options,
          correctIndex: q.correctIndex,
          explanationHi: q.explanationHi,
          explanationEn: q.explanationEn,
          subject: q.subject || subject.trim() || 'General',
          examCategory,
          quizDate,
          difficulty: (q.difficulty || 'Medium') as 'Easy' | 'Medium' | 'Hard',
        }));

        collected.push(...batchItems);

        if (Array.isArray(data.sources)) {
          for (const s of data.sources) {
            if (s.uri && !seenUris.has(s.uri)) {
              seenUris.add(s.uri);
              collectedSources.push(s);
            }
          }
        }
      }

      setDrafts(collected);
      setSources(collectedSources);
      setProgressText('');
      onNotify(
        isHi
          ? `AI ने ${collected.length} प्रश्न तैयार कर दिए हैं! नीचे जांचें और 1-क्लिक में अपलोड करें।`
          : `AI generated ${collected.length} MCQs! Review below and upload in 1 click.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to generate MCQs');
      if (collected.length > 0) {
        setDrafts(collected);
      }
      setProgressText('');
    } finally {
      setGenerating(false);
    }
  };

  const selectedDrafts = drafts.filter((d) => d.selected);

  const handleOneClickUpload = async () => {
    if (selectedDrafts.length === 0) return;
    setUploading(true);
    try {
      const nowBase = Date.now();
      const mcqs: McqQuestion[] = selectedDrafts.map((d, idx) => ({
        id: `q-ai-${nowBase}-${idx}`,
        questionHi: d.questionHi.trim(),
        questionEn: d.questionEn.trim() || d.questionHi.trim(),
        options: d.options,
        correctIndex: d.correctIndex,
        explanationHi: d.explanationHi.trim(),
        explanationEn: d.explanationEn.trim() || d.explanationHi.trim(),
        subject: d.subject.trim() || 'General',
        examCategory: d.examCategory || examCategory,
        quizDate: d.quizDate || quizDate,
        difficulty: d.difficulty,
      }));
      await onUploadMcqsBatch(mcqs);
      setDrafts((prev) => prev.filter((d) => !d.selected));
      onNotify(
        isHi
          ? `${mcqs.length} MCQ एक क्लिक में Daily Quiz व सभी यूज़र्स के फोन पर अपलोड हो गए!`
          : `${mcqs.length} MCQs uploaded in 1 click to Daily Quiz!`
      );
    } finally {
      setUploading(false);
    }
  };

  const updateDraft = (tempId: string, patch: Partial<DraftAiMcq>) => {
    setDrafts((prev) => prev.map((d) => (d.tempId === tempId ? { ...d, ...patch } : d)));
  };

  return (
    <div className="bg-gradient-to-br from-indigo-50 via-white to-amber-50/40 rounded-2xl border-2 border-indigo-200 p-5 space-y-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#28157A] text-amber-300 text-[11px] font-extrabold">
            <Sparkles className="w-3.5 h-3.5" />
            AI Quiz Creator · 1-Click Upload
          </span>
          <h2 className="text-base font-extrabold text-slate-900 mt-1">
            {isHi
              ? 'AI से किसी भी क्लास का MCQ खोजें और एक क्लिक में अपलोड करें'
              : 'AI MCQ Finder & 1-Click Batch Uploader'}
          </h2>
          <p className="text-xs text-slate-600">
            {isHi
              ? 'बस लिखें कि क्या-क्या डालना है और कितने प्रश्न चाहिए — AI खुद खोजकर हिन्दी + English में MCQ बना देगा।'
              : 'Just describe what topics & how many MCQs you want — AI searches, crafts bilingual MCQs, and lets you upload all in 1 click.'}
          </p>
        </div>
      </div>

      {/* Quick Ideas */}
      <div className="flex flex-wrap gap-1.5">
        {presets.map((p, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              setPrompt(p.prompt);
              if (categories.includes(p.cat)) setExamCategory(p.cat);
              setSubject(p.sub);
            }}
            className="px-2.5 py-1 rounded-lg bg-white border border-indigo-200 hover:border-[#3B21A8] text-[11px] font-bold text-[#28157A] cursor-pointer"
          >
            + {p.labelHi}
          </button>
        ))}
      </div>

      <form onSubmit={handleGenerateWithAi} className="space-y-3">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            {isHi ? 'AI को बताएं कि क्या-क्या प्रश्न डालने हैं:' : 'Tell AI what MCQs to search & create:'}
          </label>
          <textarea
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={
              isHi
                ? 'उदाहरण: Class 10 Bihar Board Science प्रकाश का परावर्तन तथा अपवर्तन के 20 महत्वपूर्ण बोर्ड प्रश्न उत्तर और व्याख्या के साथ'
                : 'e.g., Class 10 Science Light Reflection & Refraction 20 important board exam MCQs with explanation'
            }
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-indigo-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              {isHi ? 'किस क्लास का Quiz' : 'Class / Exam'}
            </label>
            <select
              value={examCategory}
              onChange={(e) => setExamCategory(e.target.value)}
              className="w-full px-3 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-xl"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              {isHi ? 'विषय (Subject)' : 'Subject (Optional)'}
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={isHi ? 'जैसे Science / Maths' : 'e.g. Science'}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              {isHi ? 'Daily Quiz दिनांक' : 'Quiz Date'}
            </label>
            <input
              type="date"
              value={quizDate}
              onChange={(e) => setQuizDate(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              {isHi ? 'कठिनाई (Difficulty)' : 'Difficulty'}
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}
              className="w-full px-3 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-xl"
            >
              <option value="Mixed">{isHi ? 'मिश्रित (Mixed)' : 'Mixed'}</option>
              <option value="Easy">{isHi ? 'आसान (Easy)' : 'Easy'}</option>
              <option value="Medium">{isHi ? 'मध्यम (Medium)' : 'Medium'}</option>
              <option value="Hard">{isHi ? 'कठिन (Hard)' : 'Hard'}</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              {isHi ? 'कितने MCQ (1–100)' : 'MCQ Count (1–100)'}
            </label>
            <input
              type="number"
              min={1}
              max={100}
              value={countInput}
              onChange={(e) => setCountInput(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono font-bold bg-white border border-slate-200 rounded-xl"
            />
          </div>
        </div>

        {/* Quick Count Buttons + Web Search Toggle + Generate Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-slate-500">
              {isHi ? 'जल्दी चुनें:' : 'Quick Count:'}
            </span>
            {['5', '10', '20', '30', '50'].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setCountInput(num)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                  countInput === num
                    ? 'bg-[#28157A] text-white border-[#28157A]'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {num}
              </button>
            ))}

            <label className="inline-flex items-center gap-1.5 ml-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={useWebSearch}
                onChange={(e) => setUseWebSearch(e.target.checked)}
                className="rounded accent-[#3B21A8]"
              />
              <Globe className="w-3.5 h-3.5 text-[#3B21A8]" />
              {isHi ? 'Google Search से खोजें' : 'Search Web for Facts'}
            </label>
          </div>

          <button
            type="submit"
            disabled={generating}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-extrabold text-white bg-gradient-to-r from-[#28157A] to-[#4C2CE0] rounded-xl shadow-sm hover:opacity-95 disabled:opacity-50 cursor-pointer"
          >
            {generating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4 text-amber-300" />
            )}
            {generating
              ? isHi
                ? 'AI खोज रहा है...'
                : 'Generating...'
              : isHi
                ? 'AI से प्रश्न खोजें (Generate MCQs)'
                : 'Search & Generate with AI'}
          </button>
        </div>
      </form>

      {progressText && (
        <div className="p-3 rounded-xl bg-indigo-100/80 border border-indigo-200 text-xs font-bold text-[#28157A] flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          <span>{progressText}</span>
        </div>
      )}

      {fallbackNote && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
          {fallbackNote}
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-800">
          {errorMsg}
        </div>
      )}

      {/* Grounding Sources */}
      {sources.length > 0 && (
        <div className="p-3 rounded-xl bg-white border border-indigo-100 space-y-1.5">
          <p className="text-[11px] font-bold text-slate-600 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-emerald-600" />
            {isHi ? 'AI द्वारा खोजे गए वेब स्रोत:' : 'Web Sources Consulted:'}
          </p>
          <div className="flex flex-wrap gap-2">
            {sources.map((src, i) => (
              <a
                key={i}
                href={src.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-[#3B21A8] hover:underline max-w-[260px] truncate"
              >
                <span className="truncate">{src.title}</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Preview & 1-Click Upload Area */}
      {drafts.length > 0 && (
        <div className="bg-white rounded-2xl border border-emerald-200 overflow-hidden shadow-xs">
          <div className="p-4 bg-emerald-50/80 border-b border-emerald-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="text-sm font-extrabold text-emerald-950 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                {isHi
                  ? `तैयार प्रश्न प्रीव्यू (${selectedDrafts.length}/${drafts.length} चयनित)`
                  : `Generated Preview (${selectedDrafts.length}/${drafts.length} selected)`}
              </h3>
              <button
                type="button"
                onClick={() => {
                  const allSelected = selectedDrafts.length === drafts.length;
                  setDrafts((prev) => prev.map((d) => ({ ...d, selected: !allSelected })));
                }}
                className="px-2.5 py-1 text-[11px] font-bold bg-white border border-emerald-200 text-emerald-800 rounded-lg cursor-pointer"
              >
                {selectedDrafts.length === drafts.length
                  ? isHi
                    ? 'सभी हटाएं'
                    : 'Deselect All'
                  : isHi
                    ? 'सभी चुनें'
                    : 'Select All'}
              </button>
              <button
                type="button"
                onClick={() => setDrafts([])}
                className="px-2.5 py-1 text-[11px] font-bold bg-white border border-rose-200 text-rose-700 rounded-lg cursor-pointer"
              >
                {isHi ? 'लिस्ट साफ़ करें' : 'Clear Drafts'}
              </button>
            </div>

            <button
              type="button"
              disabled={selectedDrafts.length === 0 || uploading}
              onClick={handleOneClickUpload}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-extrabold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-95 rounded-xl shadow-sm disabled:opacity-40 cursor-pointer"
            >
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              {uploading
                ? isHi
                  ? 'अपलोड हो रहा है...'
                  : 'Uploading...'
                : isHi
                  ? `1-क्लिक में सभी अपलोड करें (${selectedDrafts.length})`
                  : `1-Click Upload Selected (${selectedDrafts.length})`}
            </button>
          </div>

          <div className="max-h-[460px] overflow-y-auto divide-y divide-slate-100">
            {drafts.map((d, idx) => {
              const isEditing = editingTempId === d.tempId;
              return (
                <div key={d.tempId} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <label className="flex items-start gap-2.5 cursor-pointer flex-1">
                      <input
                        type="checkbox"
                        checked={d.selected}
                        onChange={(e) => updateDraft(d.tempId, { selected: e.target.checked })}
                        className="mt-1 accent-emerald-600"
                      />
                      <div className="space-y-1 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                          <span className="text-[#3B21A8]">Q{idx + 1}</span>
                          <span className="px-2 py-0.5 rounded bg-indigo-50 text-[#28157A]">
                            {d.examCategory}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                            {d.subject}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-mono">
                            {d.quizDate}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-slate-900">{d.questionHi}</p>
                        {d.questionEn !== d.questionHi && (
                          <p className="text-xs text-slate-500">{d.questionEn}</p>
                        )}
                      </div>
                    </label>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingTempId(isEditing ? null : d.tempId)}
                        className="p-1.5 text-[#3B21A8] hover:bg-indigo-50 rounded-lg cursor-pointer"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDrafts((prev) => prev.filter((item) => item.tempId !== d.tempId))}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {!isEditing ? (
                    <div className="pl-6 space-y-1">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                        {d.options.map((opt, oIdx) => (
                          <div
                            key={oIdx}
                            className={`px-2.5 py-1.5 rounded-lg border ${
                              oIdx === d.correctIndex
                                ? 'bg-emerald-50 border-emerald-300 font-bold text-emerald-900'
                                : 'bg-slate-50 border-slate-200 text-slate-700'
                            }`}
                          >
                            ({String.fromCharCode(65 + oIdx)}) {opt.hi}
                          </div>
                        ))}
                      </div>
                      <p className="text-[11px] text-slate-600">
                        <span className="font-bold text-[#28157A]">व्याख्या:</span> {d.explanationHi}
                      </p>
                    </div>
                  ) : (
                    <div className="pl-6 pt-2 space-y-2 bg-indigo-50/50 p-3 rounded-xl border border-indigo-200">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <select
                          value={d.examCategory}
                          onChange={(e) => updateDraft(d.tempId, { examCategory: e.target.value })}
                          className="px-2.5 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg"
                        >
                          {categories.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={d.subject}
                          onChange={(e) => updateDraft(d.tempId, { subject: e.target.value })}
                          placeholder="Subject"
                          className="px-2.5 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg"
                        />
                        <input
                          type="date"
                          value={d.quizDate}
                          onChange={(e) => updateDraft(d.tempId, { quizDate: e.target.value })}
                          className="px-2.5 py-1.5 text-xs font-mono bg-white border border-indigo-200 rounded-lg"
                        />
                      </div>
                      <input
                        type="text"
                        value={d.questionHi}
                        onChange={(e) => updateDraft(d.tempId, { questionHi: e.target.value })}
                        placeholder="Question (Hindi)"
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg"
                      />
                      <input
                        type="text"
                        value={d.questionEn}
                        onChange={(e) => updateDraft(d.tempId, { questionEn: e.target.value })}
                        placeholder="Question (English)"
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        {d.options.map((opt, oIdx) => (
                          <input
                            key={oIdx}
                            type="text"
                            value={opt.hi}
                            onChange={(e) => {
                              const nextOpts = d.options.map((item, i) =>
                                i === oIdx ? { hi: e.target.value, en: e.target.value } : item
                              );
                              updateDraft(d.tempId, { options: nextOpts });
                            }}
                            placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                            className="px-2.5 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg"
                          />
                        ))}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <select
                          value={d.correctIndex}
                          onChange={(e) => updateDraft(d.tempId, { correctIndex: Number(e.target.value) })}
                          className="px-2.5 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg"
                        >
                          <option value={0}>Correct: Option A</option>
                          <option value={1}>Correct: Option B</option>
                          <option value={2}>Correct: Option C</option>
                          <option value={3}>Correct: Option D</option>
                        </select>
                        <input
                          type="text"
                          value={d.explanationHi}
                          onChange={(e) => updateDraft(d.tempId, { explanationHi: e.target.value, explanationEn: e.target.value })}
                          placeholder="Explanation"
                          className="px-2.5 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg sm:col-span-2"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingTempId(null)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-white bg-[#28157A] rounded-lg cursor-pointer"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        Done
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
