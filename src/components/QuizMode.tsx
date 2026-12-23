import { useState, useRef, type FormEvent } from 'react';
import { ArrowRight, Check, Eye, RotateCcw, Shuffle, X } from 'lucide-react';
import { CURRICULUM } from '../data/curriculum';
import { checkAnswer } from '../utils/checkAnswer';

interface QuizQuestion {
  id: string;
  q: string;
  a: string;
  subjectName: string;
  topicTitle: string;
}

interface QuizResult {
  question: QuizQuestion;
  userAnswer: string;
  isCorrect: boolean;
  skipped: boolean;
}

interface QuizModeProps {
  initialSubjectId?: string;
  onSolved: (questionId: string) => void;
}

const COUNTS = [5, 10, 20];

function buildQuizPool(subjectId: string): QuizQuestion[] {
  const subjects =
    subjectId === 'all' ? CURRICULUM : CURRICULUM.filter((s) => s.id === subjectId);

  const pool: QuizQuestion[] = [];
  for (const subject of subjects) {
    for (const topic of subject.topics) {
      for (const q of topic.questions) {
        pool.push({
          id: q.id,
          q: q.q,
          a: q.a,
          subjectName: subject.name,
          topicTitle: topic.title,
        });
      }
      pool.push({
        id: topic.quickCheck.id,
        q: topic.quickCheck.q,
        a: topic.quickCheck.a,
        subjectName: subject.name,
        topicTitle: topic.title,
      });
    }
  }
  return pool;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function QuizMode({ initialSubjectId = 'all', onSolved }: QuizModeProps) {
  const [selectedSubject, setSelectedSubject] = useState(initialSubjectId);
  const [questionCount, setQuestionCount] = useState(10);
  const [phase, setPhase] = useState<'setup' | 'running' | 'summary'>('setup');
  const [quizItems, setQuizItems] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [revealed, setRevealed] = useState(false);
  const [results, setResults] = useState<QuizResult[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const startQuiz = (subject = selectedSubject, count = questionCount) => {
    const pool = shuffleArray(buildQuizPool(subject));
    const selected = pool.slice(0, Math.min(count, pool.length));
    setQuizItems(selected);
    setCurrentIndex(0);
    setInput('');
    setFeedback('idle');
    setRevealed(false);
    setResults([]);
    setPhase('running');
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const currentItem = quizItems[currentIndex];
  const hasSuperscript = currentItem ? /[⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(currentItem.a) : false;
  const hasRho = currentItem ? currentItem.a.includes('ρ') : false;

  const advance = (record: QuizResult) => {
    const nextResults = [...results, record];
    setResults(nextResults);
    if (currentIndex + 1 >= quizItems.length) {
      setPhase('summary');
    } else {
      setCurrentIndex((i) => i + 1);
      setInput('');
      setFeedback('idle');
      setRevealed(false);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!currentItem) return;

    if (feedback === 'correct') {
      advance({
        question: currentItem,
        userAnswer: input,
        isCorrect: true,
        skipped: false,
      });
      return;
    }

    if (!input.trim()) return;
    if (checkAnswer(input, currentItem.a)) {
      setFeedback('correct');
      onSolved(currentItem.id);
    } else {
      setFeedback('wrong');
    }
  };

  const handleSkipOrNext = () => {
    if (!currentItem) return;
    if (feedback === 'correct') {
      advance({
        question: currentItem,
        userAnswer: input,
        isCorrect: true,
        skipped: false,
      });
    } else {
      advance({
        question: currentItem,
        userAnswer: input.trim(),
        isCorrect: false,
        skipped: !input.trim(),
      });
    }
  };

  const insertSymbol = (sym: string) => {
    setInput((prev) => prev + sym);
    if (feedback !== 'idle') setFeedback('idle');
    inputRef.current?.focus();
  };

  if (phase === 'setup') {
    const poolSize = buildQuizPool(selectedSubject).length;
    return (
      <section className="max-w-2xl mx-auto">
        <div className="bg-[var(--surface)] border border-[var(--line)] rounded-xl p-6 sm:p-8">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--ink)] tracking-tight">
            Шалгалт эхлүүлэх
          </h1>
          <p className="mt-2 text-[15px] text-[var(--ink-muted)] leading-relaxed">
            Сонгосон хичээлээс санамсаргүй асуултууд гарна. Хариултаа бичиж шалгаад оноогоо
            хараарай.
          </p>

          <div className="mt-6">
            <label className="block text-sm font-medium text-[var(--ink)] mb-2.5">
              Хичээл сонгох
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedSubject('all')}
                aria-pressed={selectedSubject === 'all'}
                className={`h-10 px-4 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedSubject === 'all'
                    ? 'bg-[var(--mark)] text-[var(--mark-ink)] border-[var(--mark)] font-semibold'
                    : 'bg-[var(--surface)] text-[var(--ink)] border-[var(--line)] hover:bg-[var(--surface-subtle)]'
                }`}
              >
                Бүх хичээл
              </button>
              {CURRICULUM.map((subject) => (
                <button
                  key={subject.id}
                  type="button"
                  onClick={() => setSelectedSubject(subject.id)}
                  aria-pressed={selectedSubject === subject.id}
                  className={`h-10 px-4 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedSubject === subject.id
                      ? 'bg-[var(--mark)] text-[var(--mark-ink)] border-[var(--mark)] font-semibold'
                      : 'bg-[var(--surface)] text-[var(--ink)] border-[var(--line)] hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  {subject.name}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium text-[var(--ink)] mb-2.5">
              Асуултын тоо
            </label>
            <div className="flex flex-wrap gap-2">
              {COUNTS.map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setQuestionCount(cnt)}
                  aria-pressed={questionCount === cnt}
                  className={`h-10 px-5 text-sm font-medium font-mono-math rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    questionCount === cnt
                      ? 'bg-[var(--mark)] text-[var(--mark-ink)] border-[var(--mark)] font-semibold'
                      : 'bg-[var(--surface)] text-[var(--ink)] border-[var(--line)] hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  {cnt} асуулт
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-[var(--ink-muted)] font-mono-math">
              Нийт боломжит асуулт: {poolSize}
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-[var(--line)] flex items-center justify-between gap-4">
            <span className="text-xs text-[var(--ink-muted)]">
              Зэргийг <span className="font-mono-math">3^5</span> хэлбэрээр бичиж болно
            </span>
            <button
              type="button"
              onClick={() => startQuiz()}
              className="h-11 px-6 text-sm font-semibold rounded-lg bg-[var(--board)] text-[var(--chalk)] hover:bg-[var(--board-deep)] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Shuffle className="w-4 h-4" aria-hidden="true" />
              <span>Эхлэх</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (phase === 'summary') {
    const correctCount = results.filter((r) => r.isCorrect).length;
    const total = results.length;
    const percent = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    return (
      <section className="max-w-2xl mx-auto">
        <div className="bg-[var(--surface)] border border-[var(--line)] rounded-xl p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[var(--line)]">
            <div>
              <p className="text-xs font-medium text-[var(--ink-muted)] mb-1">
                Шалгалтын дүн
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink)] font-mono-math">
                {correctCount} / {total}
              </h1>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
                Зөв хариулсан хувь:{' '}
                <strong className="text-[var(--ink)] font-mono-math">{percent}%</strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="h-10 px-4 text-sm font-medium rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Сэдэв солих
              </button>
              <button
                type="button"
                onClick={() => startQuiz()}
                className="h-10 px-5 text-sm font-semibold rounded-lg bg-[var(--board)] text-[var(--chalk)] hover:bg-[var(--board-deep)] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Дахин эхлэх</span>
              </button>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="font-display text-base font-semibold text-[var(--ink)] mb-3">
              Асуултуудын тойм
            </h2>
            <div className="divide-y divide-dashed divide-[var(--line)]">
              {results.map((r, i) => (
                <div key={`${r.question.id}-${i}`} className="py-3.5 flex items-start gap-3">
                  <span
                    className={`mt-0.5 inline-flex items-center justify-center w-6 h-6 rounded-md shrink-0 ${
                      r.isCorrect
                        ? 'bg-[var(--ok-bg)] text-[var(--ok-ink)]'
                        : 'bg-[var(--err-bg)] text-[var(--err-ink)]'
                    }`}
                    aria-label={r.isCorrect ? 'Зөв' : 'Буруу эсвэл алгассан'}
                  >
                    {r.isCorrect ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-[var(--ink-muted)] mb-0.5">
                      <span>{r.question.subjectName}</span>
                      <span aria-hidden="true" className="mx-1.5">
                        ·
                      </span>
                      <span>{r.question.topicTitle}</span>
                    </div>
                    <p className="text-[15px] font-medium text-[var(--ink)]">
                      {r.question.q}
                    </p>
                    <p className="mt-1 text-sm text-[var(--ink-muted)]">
                      Зөв хариу:{' '}
                      <strong className="text-[var(--ink)] font-semibold">
                        {r.question.a}
                      </strong>
                      {!r.isCorrect && r.userAnswer && (
                        <>
                          <span aria-hidden="true" className="mx-2">
                            ·
                          </span>
                          <span>Таны хариу: {r.userAnswer}</span>
                        </>
                      )}
                      {r.skipped && (
                        <>
                          <span aria-hidden="true" className="mx-2">
                            ·
                          </span>
                          <span>Алгассан</span>
                        </>
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  const progressPct = Math.round(((currentIndex + (feedback === 'correct' ? 1 : 0)) / quizItems.length) * 100);

  return (
    <section className="max-w-2xl mx-auto">
      <div className="bg-[var(--surface)] border border-[var(--line)] rounded-xl p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4 text-xs text-[var(--ink-muted)] mb-3">
          <div className="min-w-0 truncate">
            <span className="font-medium text-[var(--ink)]">{currentItem.subjectName}</span>
            <span aria-hidden="true" className="mx-1.5">
              ·
            </span>
            <span>{currentItem.topicTitle}</span>
          </div>
          <span className="font-mono-math shrink-0">
            {currentIndex + 1} / {quizItems.length}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1.5 rounded-full bg-[var(--surface-subtle)] overflow-hidden mb-7">
          <div
            className="h-full bg-[var(--board)] dark:bg-[var(--mark)] transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <h1 className="font-display text-2xl sm:text-[26px] font-semibold text-[var(--ink)] leading-snug mb-6">
          {currentItem.q}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              if (feedback !== 'idle') setFeedback('idle');
            }}
            placeholder={hasSuperscript ? 'Хариу (жишээ: 3^5)' : 'Хариултаа бичнэ үү'}
            aria-label="Хариулт"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="w-full h-12 px-4 text-base bg-[var(--surface-subtle)] text-[var(--ink)] placeholder:text-[var(--ink-muted)]/75 border border-[var(--line)] rounded-lg transition-colors focus:border-[var(--board)] dark:focus:border-[var(--mark)]"
          />

          {(hasSuperscript || hasRho) && feedback !== 'correct' && (
            <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
              <span>Тэмдэг оруулах:</span>
              {hasSuperscript && (
                <button
                  type="button"
                  onClick={() => insertSymbol('^')}
                  className="font-mono-math px-2 py-1 border border-[var(--line)] rounded bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer"
                >
                  ^
                </button>
              )}
              {hasRho && (
                <button
                  type="button"
                  onClick={() => insertSymbol('ρ')}
                  className="font-mono-math px-2 py-1 border border-[var(--line)] rounded bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer"
                >
                  ρ
                </button>
              )}
            </div>
          )}

          {feedback === 'correct' && (
            <output
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-sm font-semibold bg-[var(--ok-bg)] text-[var(--ok-ink)]"
              aria-live="polite"
            >
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Зөв хийсэн</span>
            </output>
          )}

          {feedback === 'wrong' && (
            <output
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-sm font-semibold bg-[var(--err-bg)] text-[var(--err-ink)]"
              aria-live="polite"
            >
              <X className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Дахин оролдоод үзээрэй</span>
            </output>
          )}

          {revealed && (
            <p className="text-sm text-[var(--ink-muted)]">
              Хариу:{' '}
              <strong className="text-[var(--ink)] font-semibold">{currentItem.a}</strong>
            </p>
          )}

          <div className="pt-2 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                className="h-11 px-5 text-sm font-semibold rounded-lg bg-[var(--board)] text-[var(--chalk)] hover:bg-[var(--board-deep)] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{feedback === 'correct' ? 'Дараагийн асуулт' : 'Шалгах'}</span>
                {feedback === 'correct' && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
              </button>

              {feedback !== 'correct' && (
                <button
                  type="button"
                  onClick={() => setRevealed((prev) => !prev)}
                  className="h-11 px-4 text-sm font-medium rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Eye className="w-4 h-4 text-[var(--ink-muted)]" aria-hidden="true" />
                  <span>{revealed ? 'Нуух' : 'Хариу харах'}</span>
                </button>
              )}
            </div>

            {feedback !== 'correct' && (
              <button
                type="button"
                onClick={handleSkipOrNext}
                className="h-11 px-4 text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{currentIndex + 1 >= quizItems.length ? 'Дуусгах' : 'Алгасах'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="mt-4 flex justify-start">
        <button
          type="button"
          onClick={() => setPhase('setup')}
          className="text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] underline underline-offset-4 cursor-pointer"
        >
          Шалгалт цуцлах
        </button>
      </div>
    </section>
  );
}
