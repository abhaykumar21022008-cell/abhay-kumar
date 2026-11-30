import { OfflineExamResult, OfflineSubjectMark } from '../types/academy';

export const DEFAULT_CLASS10_SUBJECTS: OfflineSubjectMark[] = [
  { subject: 'गणित (Mathematics)', objectiveMarks: 0, subjectiveMarks: 0, maxObjective: 50, maxSubjective: 50 },
  { subject: 'विज्ञान (Science)', objectiveMarks: 0, subjectiveMarks: 0, maxObjective: 50, maxSubjective: 50 },
  { subject: 'सामाजिक विज्ञान (Social Science)', objectiveMarks: 0, subjectiveMarks: 0, maxObjective: 50, maxSubjective: 50 },
  { subject: 'हिन्दी (Hindi)', objectiveMarks: 0, subjectiveMarks: 0, maxObjective: 50, maxSubjective: 50 },
  { subject: 'संस्कृत (Sanskrit)', objectiveMarks: 0, subjectiveMarks: 0, maxObjective: 50, maxSubjective: 50 },
];

export interface BoardResultSummary {
  totalObjective: number;
  totalSubjective: number;
  totalObtained: number;
  totalMaxObjective: number;
  totalMaxSubjective: number;
  totalMax: number;
  percentage: number;
  division: string;
  passed: boolean;
}

export function calculateBoardResultSummary(
  subjects: OfflineSubjectMark[] = [],
  overrideDivision?: string
): BoardResultSummary {
  let totalObjective = 0;
  let totalSubjective = 0;
  let totalMaxObjective = 0;
  let totalMaxSubjective = 0;

  for (const s of subjects) {
    totalObjective += Number(s.objectiveMarks) || 0;
    totalSubjective += Number(s.subjectiveMarks) || 0;
    totalMaxObjective += Math.max(0, Number(s.maxObjective ?? 50));
    totalMaxSubjective += Math.max(0, Number(s.maxSubjective ?? 50));
  }

  const totalObtained = totalObjective + totalSubjective;
  const totalMax = totalMaxObjective + totalMaxSubjective;
  const percentage = totalMax > 0 ? Math.round((totalObtained / totalMax) * 1000) / 10 : 0;

  let division = overrideDivision?.trim() || '';
  if (!division) {
    if (percentage >= 60) division = '1st Division';
    else if (percentage >= 45) division = '2nd Division';
    else if (percentage >= 30) division = '3rd Division';
    else division = 'Fail / Re-Appear';
  }

  return {
    totalObjective,
    totalSubjective,
    totalObtained,
    totalMaxObjective,
    totalMaxSubjective,
    totalMax,
    percentage,
    division,
    passed: percentage >= 30,
  };
}

export function getOfflineResultDisplayName(res: OfflineExamResult): string {
  return res.studentName?.trim() || res.titleHi || res.titleEn;
}
