import { useState } from 'react';
import { Bookmark, BookOpen, ChevronDown, ListChecks } from 'lucide-react';
import { QuestionRow } from './QuestionRow';
import { getTopicQuestionIds } from '../data/curriculum';
import type { ProgressMap, Topic } from '../types/curriculum';

interface TopicCardProps {
  topic: Topic;
  index: number;
  subjectLabel?: string;
  progress: ProgressMap;
  isBookmarked: boolean;
  onSolved: (questionId: string) => void;
  onToggleBookmark: (topicId: string) => void;
  defaultOpenQuestions?: boolean;
}

export function TopicCard({
  topic,
  index,
  subjectLabel,
  progress,
  isBookmarked,
  onSolved,
  onToggleBookmark,
  defaultOpenQuestions = false,
}: TopicCardProps) {
  const [showExplanation, setShowExplanation] = useState(false);
  const [showQuestions, setShowQuestions] = useState(defaultOpenQuestions);

  const qIds = getTopicQuestionIds(topic);
  const solvedCount = qIds.filter((id) => progress[id]).length;
  const totalCount = qIds.length;
  const isComplete = solvedCount === totalCount;

  return (
    <article
      id={`topic-${topic.id}`}
      className="bg-[var(--surface)] border border-[var(--line)] rounded-xl p-5 sm:p-6 transition-colors"
    >
      {/* Card Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--ink-muted)] mb-1">
            {subjectLabel && (
              <>
                <span className="font-medium text-[var(--ink)]">{subjectLabel}</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span className="font-mono-math">
              {String(index + 1).padStart(2, '0')}.
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-math">
              {solvedCount}/{totalCount} зөв
            </span>
            {isComplete && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[var(--ok-ink)]">Дуусгасан</span>
              </>
            )}
          </div>

          <h2 className="font-display text-lg sm:text-xl font-semibold text-[var(--ink)] leading-snug">
            {topic.title}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => onToggleBookmark(topic.id)}
          aria-pressed={isBookmarked}
          aria-label={isBookmarked ? 'Тэмдэглэл хасах' : 'Сэдэв тэмдэглэх'}
          title={isBookmarked ? 'Тэмдэглэл хасах' : 'Дараа харахаар тэмдэглэх'}
          className={`h-9 w-9 inline-flex items-center justify-center rounded-lg border transition-colors shrink-0 cursor-pointer ${
            isBookmarked
              ? 'bg-[var(--mark)] text-[var(--mark-ink)] border-[var(--mark)]'
              : 'bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--line)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
          }`}
        >
          <Bookmark
            className="w-4 h-4"
            fill={isBookmarked ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Core Rule Summary */}
      <p className="mt-2.5 text-[15px] sm:text-base text-[var(--ink)] leading-relaxed max-w-[70ch]">
        {topic.summary}
      </p>

      {/* Expandable Toggle Controls */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setShowExplanation((prev) => !prev)}
          aria-expanded={showExplanation}
          className={`h-9 px-3.5 text-sm font-medium rounded-lg border transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
            showExplanation
              ? 'bg-[var(--mark)] text-[var(--mark-ink)] border-[var(--mark)]'
              : 'bg-[var(--surface)] text-[var(--ink)] border-[var(--line)] hover:bg-[var(--surface-subtle)]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Тайлбар</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${showExplanation ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          onClick={() => setShowQuestions((prev) => !prev)}
          aria-expanded={showQuestions}
          className={`h-9 px-3.5 text-sm font-medium rounded-lg border transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
            showQuestions
              ? 'bg-[var(--mark)] text-[var(--mark-ink)] border-[var(--mark)]'
              : 'bg-[var(--surface)] text-[var(--ink)] border-[var(--line)] hover:bg-[var(--surface-subtle)]'
          }`}
        >
          <ListChecks className="w-3.5 h-3.5" aria-hidden="true" />
          <span>5 асуулт</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${showQuestions ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Expandable Explanation */}
      {showExplanation && (
        <div className="mt-3.5 py-3.5 px-4 rounded-lg bg-[var(--surface-subtle)] text-[15px] text-[var(--ink)] leading-relaxed">
          {topic.explanation}
        </div>
      )}

      {/* Expandable 5 Practice Questions */}
      {showQuestions && (
        <div className="mt-4 pt-2 border-t border-[var(--line)] divide-y divide-dashed divide-[var(--line)]">
          {topic.questions.map((q, qIdx) => (
            <QuestionRow
              key={q.id}
              item={q}
              index={qIdx}
              isSolved={Boolean(progress[q.id])}
              onSolved={onSolved}
              compact
            />
          ))}
        </div>
      )}

      {/* Quick Check Question (always immediately visible like the original script) */}
      <div className="mt-4 pt-3 border-t border-dashed border-[var(--line-strong)]">
        <div className="text-xs font-medium text-[var(--ink-muted)] mb-0.5">
          Шалгах асуулт
        </div>
        <QuestionRow
          item={topic.quickCheck}
          isSolved={Boolean(progress[topic.quickCheck.id])}
          onSolved={onSolved}
          revealLabel="Хариу харах"
          compact
        />
      </div>
    </article>
  );
}
