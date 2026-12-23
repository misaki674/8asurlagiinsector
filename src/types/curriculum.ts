export interface QuestionItem {
  id: string;
  q: string;
  a: string;
}

export interface Topic {
  id: string;
  subjectId: string;
  title: string;
  summary: string;
  explanation: string;
  questions: QuestionItem[];
  quickCheck: QuestionItem;
}

export interface Subject {
  id: string;
  name: string;
  shortLabel: string;
  description: string;
  symbol: string;
  topics: Topic[];
}

export type ViewMode = 'lessons' | 'quiz' | 'bookmarks' | 'progress';

export type TopicFilter = 'all' | 'unsolved' | 'solved' | 'bookmarked';

/** Maps questionId -> true if answered correctly at least once */
export type ProgressMap = Record<string, boolean>;
