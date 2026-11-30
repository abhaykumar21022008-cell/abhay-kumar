import { OfflineExamResult } from '../types/academy';
import { calculateBoardResultSummary } from './boardResultCalc';

export interface PickedFilePayload {
  url: string;
  fileName: string;
  sizeLabel: string;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      if (!src) {
        reject(new Error('Empty image data'));
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(src);
      img.onload = () => {
        const tryEncode = (maxDim: number, quality: number): string => {
          const ratio = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          const w = Math.max(1, Math.round((img.width || 1) * ratio));
          const h = Math.max(1, Math.round((img.height || 1) * ratio));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) return src;
          ctx.drawImage(img, 0, 0, w, h);
          return canvas.toDataURL('image/jpeg', quality);
        };

        let out = tryEncode(1280, 0.78);
        if (out.length > 420_000) {
          out = tryEncode(960, 0.65);
        }
        if (out.length > 420_000) {
          out = tryEncode(720, 0.55);
        }
        resolve(out);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Reads an image or PDF file into a cross-browser Data URL safe for Firestore (< 1MB doc limit).
 * Images are automatically compressed via canvas so phone photos sync cleanly across all browsers.
 */
export async function readPickedResultFile(file: File): Promise<PickedFilePayload> {
  const sizeLabel = formatFileSize(file.size);

  if (file.type.startsWith('image/')) {
    const compressedUrl = await compressImageFile(file);
    return { url: compressedUrl, fileName: file.name, sizeLabel };
  }

  return new Promise((resolve, reject) => {
    if (file.size <= 680 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string' && reader.result) {
          resolve({ url: reader.result, fileName: file.name, sizeLabel });
        } else {
          reject(new Error('Failed to read file'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    } else {
      // Fallback for large local videos/PDFs beyond 680 KB
      resolve({ url: URL.createObjectURL(file), fileName: file.name, sizeLabel });
    }
  });
}

/**
 * Triggers a browser download for a Photo or PDF (or generates a clean printable summary if sample).
 */
export function downloadOfflineResultAsset(
  url: string | undefined,
  fileName: string | undefined,
  fallbackResult: OfflineExamResult,
  kind: 'pdf' | 'photo'
): void {
  if (url) {
    const a = document.createElement('a');
    a.href = url;
    a.download =
      fileName ||
      `${(fallbackResult.studentName || fallbackResult.titleEn).replace(/[^a-z0-9]/gi, '_').toLowerCase()}.${kind === 'pdf' ? 'pdf' : 'png'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return;
  }

  downloadBoardMarksheetHtml(fallbackResult);
}

function escHtml(v: string): string {
  return v
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function downloadBoardMarksheetHtml(result: OfflineExamResult): void {
  const subjects = result.subjectMarks ?? [];
  const summary = calculateBoardResultSummary(subjects, result.division);
  const rowsHtml = subjects
    .map((s) => {
      const maxM = (s.maxObjective ?? 50) + (s.maxSubjective ?? 50);
      const tot = (Number(s.objectiveMarks) || 0) + (Number(s.subjectiveMarks) || 0);
      return `<tr>
        <td><strong>${escHtml(s.subject)}</strong></td>
        <td style="text-align:center">${maxM}</td>
        <td style="text-align:center">${s.objectiveMarks}</td>
        <td style="text-align:center">${s.subjectiveMarks}</td>
        <td style="text-align:center"><strong>${tot}</strong></td>
      </tr>`;
    })
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Board Marksheet - ${escHtml(result.studentName || result.titleEn)}</title>
<style>
  body { font-family: system-ui, sans-serif; background:#f8fafc; margin:0; padding:28px; color:#0f172a; }
  .sheet { max-width:760px; margin:0 auto; background:#fff; border:3px double #28157A; border-radius:14px; overflow:hidden; }
  .head { background:linear-gradient(135deg,#1E1470,#4C2CE0); color:#fff; padding:22px 26px; text-align:center; }
  .head h1 { margin:0; font-size:22px; color:#fbbf24; letter-spacing:1px; }
  .head p { margin:5px 0 0; font-size:13px; color:#e0e7ff; font-weight:600; }
  .meta { display:grid; grid-template-columns:1fr 1fr; gap:10px 24px; padding:18px 26px; background:#f8fafc; border-bottom:1px solid #cbd5e1; font-size:13px; }
  .meta strong { color:#28157A; }
  table { width:100%; border-collapse:collapse; font-size:13px; }
  th { background:#eef2ff; color:#1e1b4b; padding:10px 12px; border-bottom:2px solid #c7d2fe; text-align:left; }
  td { padding:10px 12px; border-bottom:1px solid #e2e8f0; }
  .foot-row { background:#f1f5f9; font-weight:800; }
  .summary { display:flex; justify-content:space-between; align-items:center; padding:16px 26px; background:#ecfdf5; border-top:2px solid #10b981; font-size:14px; font-weight:700; color:#065f46; }
</style>
</head>
<body>
  <div class="sheet">
    <div class="head">
      <h1>GYAN DHARA — STATEMENT OF MARKS</h1>
      <p>${escHtml(result.titleHi)} (${escHtml(result.examCategory)} · ${escHtml(result.examDate)})</p>
    </div>
    <div class="meta">
      <div>Student Name: <strong>${escHtml(result.studentName || 'Student')}</strong></div>
      <div>Roll Number: <strong>${escHtml(result.rollNumber || 'N/A')}</strong></div>
      <div>Father's Name: <strong>${escHtml(result.fatherName || 'N/A')}</strong></div>
      <div>Center / Batch: <strong>${escHtml(result.batchOrCenter || 'Gyan Dhara Main Center')}</strong></div>
    </div>
    <table>
      <thead>
        <tr>
          <th>Subject</th>
          <th style="text-align:center">Full Marks</th>
          <th style="text-align:center">Objective</th>
          <th style="text-align:center">Subjective</th>
          <th style="text-align:center">Total Obtained</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
        <tr class="foot-row">
          <td>GRAND TOTAL</td>
          <td style="text-align:center">${summary.totalMax}</td>
          <td style="text-align:center">${summary.totalObjective}</td>
          <td style="text-align:center">${summary.totalSubjective}</td>
          <td style="text-align:center">${summary.totalObtained}</td>
        </tr>
      </tbody>
    </table>
    <div class="summary">
      <span>Percentage: ${summary.percentage}%</span>
      <span>Result / Division: ${escHtml(summary.division)}</span>
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = `${(result.studentName || result.id).replace(/[^a-z0-9]/gi, '_')}_marksheet.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
}
