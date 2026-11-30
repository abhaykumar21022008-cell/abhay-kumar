import { OfflineExamResult } from '../types/academy';
import { calculateBoardResultSummary } from './boardResultCalc';

interface CompactSharedPayload {
  id: string;
  studentName?: string;
  rollNumber?: string;
  fatherName?: string;
  division?: string;
  examCategory: string;
  examDate: string;
  titleHi: string;
  titleEn: string;
  batchOrCenter?: string;
  subjectMarks?: OfflineExamResult['subjectMarks'];
}

function toBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Utf8(b64Url: string): string {
  const b64 = b64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64 + '==='.slice((b64.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function buildSingleResultShareUrl(res: OfflineExamResult): string {
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  const params = new URLSearchParams();
  params.set('result', res.id);

  const compact: CompactSharedPayload = {
    id: res.id,
    studentName: res.studentName,
    rollNumber: res.rollNumber,
    fatherName: res.fatherName,
    division: res.division,
    examCategory: res.examCategory,
    examDate: res.examDate,
    titleHi: res.titleHi,
    titleEn: res.titleEn,
    batchOrCenter: res.batchOrCenter,
    subjectMarks: res.subjectMarks,
  };

  try {
    const encoded = toBase64Utf8(JSON.stringify(compact));
    if (encoded.length <= 1600) {
      params.set('r', encoded);
    }
  } catch {
    // Fallback to id-only link if encoding fails
  }

  return `${baseUrl}?${params.toString()}`;
}

export function buildCategoryResultShareUrl(category: string): string {
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  const params = new URLSearchParams();
  params.set('page', 'result');
  if (category && category !== 'All') {
    params.set('cat', category);
  }
  return `${baseUrl}?${params.toString()}`;
}

export function buildSingleResultShareText(res: OfflineExamResult): string {
  const name = res.studentName || res.titleHi;
  const summary =
    res.subjectMarks && res.subjectMarks.length > 0
      ? calculateBoardResultSummary(res.subjectMarks, res.division)
      : null;

  if (summary) {
    return `GYAN DHARA (${res.examCategory} Result) — ${name}${
      res.fatherName ? ` | पिता: ${res.fatherName}` : ''
    } | कुल अंक: ${summary.totalObtained}/${summary.totalMax} (${summary.percentage}% · ${summary.division})`;
  }
  return `GYAN DHARA (${res.examCategory} Result) — ${name}`;
}

export function parseSharedUrlParams(): {
  page?: 'result';
  cat?: string;
  resultId?: string;
  decodedResult?: OfflineExamResult;
} {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  const page = params.get('page') === 'result' ? 'result' : undefined;
  const cat = params.get('cat') || undefined;
  const resultId = params.get('result') || undefined;
  const rawPayload = params.get('r');

  let decodedResult: OfflineExamResult | undefined;
  if (rawPayload) {
    try {
      const parsed = JSON.parse(fromBase64Utf8(rawPayload)) as CompactSharedPayload;
      if (parsed && parsed.id) {
        decodedResult = {
          id: parsed.id,
          studentName: parsed.studentName,
          rollNumber: parsed.rollNumber,
          fatherName: parsed.fatherName,
          division: parsed.division,
          examCategory: parsed.examCategory || 'Class 10',
          examDate: parsed.examDate || '29 Nov 2026',
          titleHi: parsed.titleHi || 'ऑफलाइन परीक्षा रिजल्ट',
          titleEn: parsed.titleEn || 'Offline Exam Result',
          batchOrCenter: parsed.batchOrCenter,
          subjectMarks: parsed.subjectMarks,
          uploadedBy: 'Admin',
          uploadedAt: 'Shared',
        };
      }
    } catch {
      decodedResult = undefined;
    }
  }

  return { page, cat, resultId, decodedResult };
}

export async function shareOrCopyResultLink(options: {
  title: string;
  text: string;
  url: string;
}): Promise<'shared' | 'copied' | 'failed'> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: options.title,
        text: options.text,
        url: options.url,
      });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'failed';
      }
    }
  }

  const copyContent = options.url;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(copyContent);
      return 'copied';
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = copyContent;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok ? 'copied' : 'failed';
  } catch {
    return 'failed';
  }
}
