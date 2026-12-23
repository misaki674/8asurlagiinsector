import { useState, useRef, type FormEvent } from 'react';
import { Check, Eye, EyeOff, X } from 'lucide-react';
import { checkAnswer } from '../utils/checkAnswer';
import type { QuestionItem } from '../types/curriculum';

interface QuestionRowProps {
  item: QuestionItem;
  index?: number;
  isSolved: boolean;
  onSolved: (questionId: string) => void;
  revealLabel?: string;
  compact?: boolean;
}

const SUPERSCRIPT_RE = /[⁰¹²³⁴⁵⁶⁷⁸⁹]/;

export function QuestionRow({
  item,
  index,
  isSolved,
  onSolved,
  revealLabel = 'Хариу',
  compact = false,
}: QuestionRowProps) {
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [revealed, setRevealed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const hasSuperscript = SUPERSCRIPT_RE.test(item.a);
  const hasRho = item.a.includes('ρ');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    if (checkAnswer(input, item.a)) {
      setStatus('correct');
      onSolved(item.id);
    } else {
      setStatus('wrong');
    }
  };

  const handleChange = (val: string) => {
    setInput(val);
    if (status !== 'idle') {
      setStatus('idle');
    }
  };

  const insertSymbol = (sym: string) => {
    const next = input + sym;
    setInput(next);
    if (status !== 'idle') setStatus('idle');
    inputRef.current?.focus();
  };

  return (
    <div className={compact ? 'py-3' : 'py-3.5'}>
      <div className="flex items-start justify-between gap-3 mb-2">
        <p className="text-[15px] leading-snug text-[var(--ink)] font-medium">
          {index !== undefined && (
            <span className="font-mono-math text-xs text-[var(--ink-muted)] mr-2">
              {index + 1}.
            </span>
          )}
          <span>{item.q}</span>
        </p>
        {isSolved && (
          <span
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ok-ink)] shrink-0 whitespace-nowrap"
            title="Зөв хариулсан"
          >
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Болсон</span>
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={hasSuperscript ? 'Хариу (ж: 3^5)' : 'Хариултаа бичнэ үү'}
          aria-label={item.q}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="flex-1 min-w-[160px] h-10 px-3 text-[15px] bg-[var(--surface-subtle)] text-[var(--ink)] placeholder:text-[var(--ink-muted)]/75 border border-[var(--line)] rounded-lg transition-colors focus:border-[var(--board)] dark:focus:border-[var(--mark)]"
        />

        <button
          type="submit"
          className="h-10 px-4 text-sm font-medium rounded-lg bg-[var(--board)] text-[var(--chalk)] hover:bg-[var(--board-deep)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Шалгах
        </button>

        <button
          type="button"
          onClick={() => setRevealed((prev) => !prev)}
          aria-expanded={revealed}
          className="h-10 px-3 text-sm font-medium rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {revealed ? (
            <EyeOff className="w-3.5 h-3.5 text-[var(--ink-muted)]" aria-hidden="true" />
          ) : (
            <Eye className="w-3.5 h-3.5 text-[var(--ink-muted)]" aria-hidden="true" />
          )}
          <span>{revealed ? 'Нуух' : revealLabel}</span>
        </button>
      </form>

      {(hasSuperscript || hasRho) && status !== 'correct' && (
        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
          <span>Тэмдэг:</span>
          {hasSuperscript && (
            <button
              type="button"
              onClick={() => insertSymbol('^')}
              className="font-mono-math px-1.5 py-0.5 border border-[var(--line)] rounded bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer"
            >
              ^
            </button>
          )}
          {hasRho && (
            <button
              type="button"
              onClick={() => insertSymbol('ρ')}
              className="font-mono-math px-1.5 py-0.5 border border-[var(--line)] rounded bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer"
            >
              ρ
            </button>
          )}
        </div>
      )}

      {status === 'correct' && (
        <output
          className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-sm font-semibold bg-[var(--ok-bg)] text-[var(--ok-ink)]"
          aria-live="polite"
        >
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Зөв хийсэн</span>
        </output>
      )}

      {status === 'wrong' && (
        <output
          className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-sm font-semibold bg-[var(--err-bg)] text-[var(--err-ink)]"
          aria-live="polite"
        >
          <X className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Дахин оролдоод үзээрэй</span>
        </output>
      )}

      {revealed && (
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          Хариу: <strong className="text-[var(--ink)] font-semibold">{item.a}</strong>
        </p>
      )}
    </div>
  );
}
