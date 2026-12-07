import { GoogleGenAI, Type } from '@google/genai';

interface GeneratedMcqRaw {
  questionHi?: string;
  questionEn?: string;
  options?: Array<{ hi?: string; en?: string } | string>;
  correctIndex?: number;
  explanationHi?: string;
  explanationEn?: string;
  subject?: string;
  difficulty?: string;
}

interface GenerateMcqBody {
  prompt?: string;
  examCategory?: string;
  subject?: string;
  count?: number;
  difficulty?: string;
  useWebSearch?: boolean;
  batchNumber?: number;
  totalBatches?: number;
  avoidQuestions?: string[];
}

const MCQ_RESPONSE_SCHEMA = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      questionHi: { type: Type.STRING },
      questionEn: { type: Type.STRING },
      options: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            hi: { type: Type.STRING },
            en: { type: Type.STRING },
          },
          required: ['hi', 'en'],
        },
      },
      correctIndex: { type: Type.INTEGER },
      explanationHi: { type: Type.STRING },
      explanationEn: { type: Type.STRING },
      subject: { type: Type.STRING },
      difficulty: { type: Type.STRING },
    },
    required: [
      'questionHi',
      'questionEn',
      'options',
      'correctIndex',
      'explanationHi',
      'explanationEn',
      'subject',
    ],
  },
};

function extractJsonArray(rawText: string): GeneratedMcqRaw[] {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    if (Array.isArray(parsed)) return parsed as GeneratedMcqRaw[];
    if (
      parsed &&
      typeof parsed === 'object' &&
      Array.isArray((parsed as { questions?: unknown[] }).questions)
    ) {
      return (parsed as { questions: GeneratedMcqRaw[] }).questions;
    }
  } catch {
    // Fallback below
  }

  const start = cleaned.indexOf('[');
  const end = cleaned.lastIndexOf(']');
  if (start !== -1 && end > start) {
    const slice = cleaned.slice(start, end + 1);
    const parsed = JSON.parse(slice);
    if (Array.isArray(parsed)) return parsed as GeneratedMcqRaw[];
  }

  throw new Error('AI response could not be parsed as MCQ JSON list.');
}

function normalizeGeneratedMcqs(
  items: GeneratedMcqRaw[],
  fallbackSubject: string,
  fallbackDifficulty: 'Easy' | 'Medium' | 'Hard'
) {
  return items
    .filter((item) => item && (item.questionHi || item.questionEn))
    .map((item, idx) => {
      const qHi = String(item.questionHi || item.questionEn || '').trim().slice(0, 950);
      const qEn = String(item.questionEn || item.questionHi || '').trim().slice(0, 950);

      const rawOpts = Array.isArray(item.options) ? item.options.slice(0, 4) : [];
      const opts = [0, 1, 2, 3].map((optIdx) => {
        const o = rawOpts[optIdx];
        if (typeof o === 'string') {
          const val = o.trim().slice(0, 240);
          return { hi: val || `Option ${optIdx + 1}`, en: val || `Option ${optIdx + 1}` };
        }
        if (o && typeof o === 'object') {
          const hi = String(o.hi || o.en || '').trim().slice(0, 240);
          const en = String(o.en || o.hi || '').trim().slice(0, 240);
          return {
            hi: hi || `विकल्प ${String.fromCharCode(65 + optIdx)}`,
            en: en || `Option ${String.fromCharCode(65 + optIdx)}`,
          };
        }
        return {
          hi: `विकल्प ${String.fromCharCode(65 + optIdx)}`,
          en: `Option ${String.fromCharCode(65 + optIdx)}`,
        };
      });

      const rawIdx = Number(item.correctIndex);
      const correctIndex =
        Number.isFinite(rawIdx) && rawIdx >= 0 && rawIdx <= 3 ? Math.trunc(rawIdx) : 0;

      const diffRaw = String(item.difficulty || fallbackDifficulty);
      const difficulty: 'Easy' | 'Medium' | 'Hard' =
        diffRaw === 'Easy' || diffRaw === 'Hard' ? diffRaw : 'Medium';

      return {
        tempId: `ai-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        questionHi: qHi,
        questionEn: qEn || qHi,
        options: opts,
        correctIndex,
        explanationHi: String(
          item.explanationHi ||
            item.explanationEn ||
            `सही उत्तर विकल्प ${String.fromCharCode(65 + correctIndex)} है।`
        )
          .trim()
          .slice(0, 1150),
        explanationEn: String(
          item.explanationEn ||
            item.explanationHi ||
            `Correct option is ${String.fromCharCode(65 + correctIndex)}.`
        )
          .trim()
          .slice(0, 1150),
        subject: String(item.subject || fallbackSubject || 'General').trim().slice(0, 90),
        difficulty,
      };
    });
}

function jsonResponse(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method Not Allowed' }, 405);
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || !apiKey.trim()) {
      return jsonResponse(
        { error: 'Netlify Environment Variables में GEMINI_API_KEY सेट करें।' },
        500
      );
    }

    const body = ((await req.json().catch(() => ({}))) || {}) as GenerateMcqBody;
    const prompt = String(body.prompt || '').trim().slice(0, 2000);
    if (!prompt) {
      return jsonResponse({ error: 'कृपया विषय या निर्देश लिखें (Prompt is required).' }, 400);
    }

    const examCategory = String(body.examCategory || 'Class 10').trim().slice(0, 100);
    const subject = String(body.subject || 'General').trim().slice(0, 100);
    const count = Math.max(1, Math.min(25, Math.trunc(Number(body.count) || 10)));
    const difficultyInput = String(body.difficulty || 'Mixed');
    const fallbackDiff: 'Easy' | 'Medium' | 'Hard' =
      difficultyInput === 'Easy' || difficultyInput === 'Hard' ? difficultyInput : 'Medium';
    const useWebSearch = body.useWebSearch !== false;
    const batchNumber = Math.max(1, Number(body.batchNumber) || 1);
    const totalBatches = Math.max(1, Number(body.totalBatches) || 1);
    const avoidQuestions = Array.isArray(body.avoidQuestions)
      ? body.avoidQuestions.slice(0, 40).map((q) => String(q).slice(0, 160))
      : [];

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const avoidSection =
      avoidQuestions.length > 0
        ? `\nDo NOT repeat or paraphrase any of these already-generated questions:\n- ${avoidQuestions.join('\n- ')}`
        : '';

    const baseInstruction = [
      `You are an expert Indian coaching faculty and NCERT / Board / Competitive Exam question paper setter for GYAN DHARA Coaching.`,
      `Generate EXACTLY ${count} accurate, high-yield multiple-choice questions (MCQs) tailored for "${examCategory}" (Subject focus: "${subject || 'Auto-detect from topic'}").`,
      `Difficulty level target: ${difficultyInput}.`,
      `Write every question, all 4 options, and the concise explanation cleanly in BOTH natural Hindi (Devanagari script) and clear English.`,
      `Verify all factual dates, formulas, articles, and answers carefully.`,
      `Each question MUST have 4 distinct options and a valid correctIndex (0, 1, 2, or 3).`,
    ].join(' ');

    const searchInstruction = `${baseInstruction} Return ONLY a valid raw JSON array (no markdown code fences, no extra prose) of objects with keys: questionHi, questionEn, options (array of 4 objects with hi and en), correctIndex (0-3), explanationHi, explanationEn, subject, difficulty ("Easy" | "Medium" | "Hard").`;
    const userContents = `Topic / Admin Request (Batch ${batchNumber} of ${totalBatches}):\n${prompt}\n\nTarget Class/Exam: ${examCategory}\nPreferred Subject: ${subject || 'Auto'}\nNumber of MCQs needed in this batch: ${count}${avoidSection}`;

    let responseText = '';
    let sources: Array<{ title: string; uri: string }> = [];
    let fallbackNote = '';
    let needStructuredFallback = !useWebSearch;

    if (useWebSearch) {
      try {
        const searchResp = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: userContents,
          config: {
            systemInstruction: searchInstruction,
            tools: [{ googleSearch: {} }],
            abortSignal: AbortSignal.timeout(12000),
          },
        });
        responseText = searchResp.text || '';
        extractJsonArray(responseText);
        const chunks = searchResp.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (Array.isArray(chunks)) {
          const seen = new Set<string>();
          for (const ch of chunks) {
            const web = (ch as { web?: { uri?: string; title?: string } }).web;
            if (web?.uri && !seen.has(web.uri)) {
              seen.add(web.uri);
              sources.push({ title: String(web.title || web.uri).slice(0, 140), uri: web.uri });
            }
          }
          sources = sources.slice(0, 8);
        }
      } catch {
        needStructuredFallback = true;
        fallbackNote =
          'Google Search कोटा व्यस्त होने के कारण AI ने अपने NCERT/Exam ज्ञान आधार से प्रश्न तैयार किए हैं।';
      }
    }

    if (needStructuredFallback) {
      try {
        const resp = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: userContents,
          config: {
            systemInstruction: baseInstruction,
            responseMimeType: 'application/json',
            responseSchema: MCQ_RESPONSE_SCHEMA,
            abortSignal: AbortSignal.timeout(12000),
          },
        });
        responseText = resp.text || '[]';
      } catch {
        const fallbackResp = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: userContents,
          config: {
            systemInstruction: baseInstruction,
            responseMimeType: 'application/json',
            responseSchema: MCQ_RESPONSE_SCHEMA,
            abortSignal: AbortSignal.timeout(22000),
          },
        });
        responseText = fallbackResp.text || '[]';
      }
    }

    const rawItems = extractJsonArray(responseText);
    const questions = normalizeGeneratedMcqs(rawItems, subject || 'General', fallbackDiff);
    if (questions.length === 0) {
      return jsonResponse(
        { error: 'AI से प्रश्न प्राप्त नहीं हो सके, कृपया विषय थोड़ा स्पष्ट लिखकर दोबारा प्रयास करें।' },
        502
      );
    }

    return jsonResponse({ questions, sources, fallbackNote: fallbackNote || undefined }, 200);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'AI generation failed.';
    return jsonResponse({ error: msg.slice(0, 300) }, 500);
  }
}
