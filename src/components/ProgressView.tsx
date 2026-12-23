import { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { CURRICULUM, TOTAL_QUESTIONS, getTopicQuestionIds } from '../data/curriculum';
import type { ProgressMap } from '../types/curriculum';

interface ProgressViewProps {
  progress: ProgressMap;
  bookmarks: string[];
  onSelectSubject: (subjectId: string) => void;
  onStartQuiz: (subjectId: string) => void;
  onResetProgress: () => void;
}

export function ProgressView({
  progress,
  bookmarks,
  onSelectSubject,
  onStartQuiz,
  onResetProgress,
}: ProgressViewProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const totalSolved = Object.values(progress).filter(Boolean).length;
  const totalPct = Math.round((totalSolved / TOTAL_QUESTIONS) * 100);

  return (
    <section className="max-w-4xl mx-auto space-y-6">
      {/* Overall Summary Card */}
      <div className="bg-[var(--surface)] border border-[var(--line)] rounded-xl p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[var(--ink-muted)] mb-1">
              Нийт явц
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink)] font-mono-math">
              {totalSolved} / {TOTAL_QUESTIONS}
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              <span>{totalPct}% гүйцэтгэсэн</span>
              <span aria-hidden="true" className="mx-2">
                ·
              </span>
              <span>{bookmarks.length} тэмдэглэсэн сэдэв</span>
            </p>
          </div>

          <div>
            {!confirmingReset ? (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                disabled={totalSolved === 0 && bookmarks.length === 0}
                className="h-10 px-4 text-sm font-medium rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-subtle)] disabled:opacity-45 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-[var(--ink-muted)]" aria-hidden="true" />
                <span>Явцыг шинэчлэх</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-[var(--ink)] font-medium mr-1">
                  Бүх явцыг устгах уу?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmingReset(false);
                  }}
                  className="h-9 px-3.5 text-sm font-semibold rounded-lg bg-[var(--err-ink)] text-white hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Тийм, цэвэрлэ
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="h-9 px-3.5 text-sm font-medium rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer"
                >
                  Болих
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 w-full h-2.5 rounded-full bg-[var(--surface-subtle)] overflow-hidden">
          <div
            className="h-full bg-[var(--board)] dark:bg-[var(--mark)] transition-all duration-300"
            style={{ width: `${totalPct}%` }}
          />
        </div>
      </div>

      {/* Subject Breakdown */}
      <div className="bg-[var(--surface)] border border-[var(--line)] rounded-xl divide-y divide-[var(--line)]">
        {CURRICULUM.map((subject) => {
          const subjectQIds = subject.topics.flatMap((t) => getTopicQuestionIds(t));
          const solved = subjectQIds.filter((id) => progress[id]).length;
          const total = subjectQIds.length;
          const pct = Math.round((solved / total) * 100);
          const completedTopics = subject.topics.filter((t) =>
            getTopicQuestionIds(t).every((id) => progress[id])
          ).length;

          return (
            <div
              key={subject.id}
              className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 mb-2">
                  <button
                    type="button"
                    onClick={() => onSelectSubject(subject.id)}
                    className="font-display text-lg font-semibold text-[var(--ink)] hover:underline underline-offset-4 text-left cursor-pointer"
                  >
                    {subject.name}
                  </button>
                  <div className="text-xs text-[var(--ink-muted)] font-mono-math">
                    <span>
                      {solved}/{total} асуулт
                    </span>
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    <span>
                      {completedTopics}/{subject.topics.length} сэдэв
                    </span>
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    <span className="font-semibold text-[var(--ink)]">{pct}%</span>
                  </div>
                </div>
                <div className="w-full h-2 rounded-full bg-[var(--surface-subtle)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--board)] dark:bg-[var(--mark)] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onStartQuiz(subject.id)}
                  className="h-9 px-3.5 text-sm font-medium rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Шалгах
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSubject(subject.id)}
                  className="h-9 px-3.5 text-sm font-medium rounded-lg bg-[var(--surface-subtle)] text-[var(--ink)] hover:bg-[var(--line)]/60 transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Нээх</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
