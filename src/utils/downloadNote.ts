import { StudyNote } from '../types/academy';

export function downloadStudyNoteFile(note: StudyNote) {
  if (note.fileUrl && !note.fileUrl.startsWith('blob:')) {
    const link = document.createElement('a');
    link.href = note.fileUrl;
    if (note.fileUrl.startsWith('data:')) {
      link.download =
        note.fileName ||
        `${note.id}-${note.subject.toLowerCase().replace(/\s+/g, '-')}.pdf`;
    } else {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      if (note.fileName) link.download = note.fileName;
    }
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }

  const content = [
    '====================================================================',
    'GYAN DHARA — OFFICIAL STUDY MATERIAL',
    '====================================================================',
    `Title (EN): ${note.titleEn}`,
    `Title (HI): ${note.titleHi}`,
    `Exam Category: ${note.examCategory}`,
    `Subject: ${note.subject}`,
    `Prepared By: ${note.author}`,
    `Updated: ${note.updatedAt} | Pages: ${note.pages} | Size: ${note.sizeMb}`,
    '--------------------------------------------------------------------',
    '',
    'REVISION SUMMARY:',
    note.previewText,
    '',
    'KEY EXAM TAKEAWAYS:',
    '1. Revise all Constitutional Articles, NCERT tables, and dates carefully.',
    '2. Attempt the Daily Quiz and Chapter Wise Test after reading this sheet.',
    '3. Bookmark important chapters inside GYAN DHARA Online Classes.',
    '',
    '© GYAN DHARA — Helpline: +91 91234 56780',
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${note.id}-${note.subject.toLowerCase().replace(/\s+/g, '-')}-notes.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
