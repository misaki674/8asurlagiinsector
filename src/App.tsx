import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Moon,
  Search,
  Shuffle,
  Sun,
  X,
} from 'lucide-react';
import {
  ALL_TOPICS,
  CURRICULUM,
  TOTAL_QUESTIONS,
  getTopicQuestionIds,
} from './data/curriculum';
import { TopicCard } from './components/TopicCard';
import { QuizMode } from './components/QuizMode';
import { ProgressView } from './components/ProgressView';
import type { ProgressMap, TopicFilter, ViewMode } from './types/curriculum';

const STORAGE_PROGRESS = 'grade8_mn_progress_v1';
const STORAGE_BOOKMARKS = 'grade8_mn_bookmarks_v1';
const STORAGE_THEME = 'grade8_mn_theme_v1';

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [view, setView] = useState<ViewMode>('lessons');
  const [activeSubjectId, setActiveSubjectId] = useState<string>(CURRICULUM[0].id);
  const [quizSubjectId, setQuizSubjectId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState<TopicFilter>('all');

  const [progress, setProgress] = useState<ProgressMap>(() =>
    loadJson<ProgressMap>(STORAGE_PROGRESS, {})
  );
  const [bookmarks, setBookmarks] = useState<string[]>(() =>
    loadJson<string[]>(STORAGE_BOOKMARKS, [])
  );
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_THEME);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_THEME, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage quota errors
    }
  }, [isDark]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PROGRESS, JSON.stringify(progress));
    } catch {
      // ignore storage errors
    }
  }, [progress]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_BOOKMARKS, JSON.stringify(bookmarks));
    } catch {
      // ignore storage errors
    }
  }, [bookmarks]);

  const handleSolved = (questionId: string) => {
    setProgress((prev) => {
      if (prev[questionId]) return prev;
      return { ...prev, [questionId]: true };
    });
  };

  const handleToggleBookmark = (topicId: string) => {
    setBookmarks((prev) =>
      prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId]
    );
  };

  const handleResetProgress = () => {
    setProgress({});
    setBookmarks([]);
  };

  const handleStartQuizForSubject = (subjectId: string) => {
    setQuizSubjectId(subjectId);
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToSubject = (subjectId: string) => {
    setActiveSubjectId(subjectId);
    setSearchQuery('');
    setTopicFilter('all');
    setView('lessons');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeSubject = useMemo(
    () => CURRICULUM.find((s) => s.id === activeSubjectId) ?? CURRICULUM[0],
    [activeSubjectId]
  );

  const totalSolved = useMemo(
    () => Object.values(progress).filter(Boolean).length,
    [progress]
  );
  const totalPct = Math.round((totalSolved / TOTAL_QUESTIONS) * 100);

  const subjectMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const s of CURRICULUM) {
      map[s.id] = s.name;
    }
    return map;
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const displayedTopics = useMemo(() => {
    const source = normalizedQuery ? ALL_TOPICS : activeSubject.topics;
    return source.filter((topic) => {
      if (normalizedQuery) {
        const haystack = [
          topic.title,
          topic.summary,
          topic.explanation,
          subjectMap[topic.subjectId],
          ...topic.questions.map((q) => q.q),
          topic.quickCheck.q,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(normalizedQuery)) return false;
      }

      const qIds = getTopicQuestionIds(topic);
      const isComplete = qIds.every((id) => progress[id]);

      if (topicFilter === 'unsolved') return !isComplete;
      if (topicFilter === 'solved') return isComplete;
      if (topicFilter === 'bookmarked') return bookmarks.includes(topic.id);
      return true;
    });
  }, [activeSubject.topics, bookmarks, normalizedQuery, progress, subjectMap, topicFilter]);

  const bookmarkedTopics = useMemo(
    () => ALL_TOPICS.filter((t) => bookmarks.includes(t.id)),
    [bookmarks]
  );

  const activeSubjectStats = useMemo(() => {
    const qIds = activeSubject.topics.flatMap((t) => getTopicQuestionIds(t));
    const solved = qIds.filter((id) => progress[id]).length;
    return { solved, total: qIds.length };
  }, [activeSubject, progress]);

  const navItems: { id: ViewMode; label: string }[] = [
    { id: 'lessons', label: 'Хичээлүүд' },
    { id: 'quiz', label: 'Шалгалт' },
    { id: 'bookmarks', label: 'Тэмдэглэсэн' },
    { id: 'progress', label: 'Явц' },
  ];

  return (
    <div className="min-h-screen flex flex-col notebook-paper text-[var(--ink)]">
      {/* Top Bar: strict 1-row, 3-zone contract */}
      <header className="bg-[var(--surface)] border-b border-[var(--line)]">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <button
            type="button"
            onClick={() => {
              setView('lessons');
              setSearchQuery('');
            }}
            className="font-display text-lg font-bold tracking-tight text-[var(--ink)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            8-р ангийн хичээл
          </button>

          <nav
            aria-label="Үндсэн цэс"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'quiz') setQuizSubjectId('all');
                    setView(item.id);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[var(--board)] dark:border-[var(--mark)] text-[var(--ink)] font-semibold'
                      : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--line-strong)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setIsDark((prev) => !prev)}
            aria-label={isDark ? 'Гэрэлтэй горимд шилжих' : 'Бараан горимд шилжих'}
            className="h-9 px-3.5 text-sm font-medium rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-[var(--mark)]" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 text-[var(--ink-muted)]" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{isDark ? 'Гэрэлтэй' : 'Бараан'}</span>
          </button>
        </div>

        {/* Mobile navigation row */}
        <nav
          aria-label="Гар утасны цэс"
          className="md:hidden border-t border-[var(--line)] px-4 overflow-x-auto no-scrollbar"
        >
          <div className="flex items-center gap-5 h-11">
            {navItems.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'quiz') setQuizSubjectId('all');
                    setView(item.id);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`h-full border-b-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[var(--board)] dark:border-[var(--mark)] text-[var(--ink)] font-semibold'
                      : 'border-transparent text-[var(--ink-muted)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Chalkboard Hero (shown on Lessons view) */}
      {view === 'lessons' && (
        <section className="chalkboard-surface text-[var(--chalk)] border-b-[8px] border-[var(--board-rail)]">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8 sm:py-11">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-tight text-balance">
                  Хичээлээ сонгоод уншиж, асуултад хариулаарай.
                </h1>
                <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[var(--chalk-muted)] font-mono-math">
                  <span>{CURRICULUM.length} хичээл</span>
                  <span aria-hidden="true">·</span>
                  <span>{ALL_TOPICS.length} сэдэв</span>
                  <span aria-hidden="true">·</span>
                  <span>{TOTAL_QUESTIONS} асуулт</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--mark)] font-medium">
                    Зөв: {totalSolved}/{TOTAL_QUESTIONS} ({totalPct}%)
                  </span>
                </div>
              </div>

              {/* Search across all lessons */}
              <div className="w-full lg:w-[340px] shrink-0">
                <label htmlFor="lesson-search" className="sr-only">
                  Сэдэв, асуулт хайх
                </label>
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-[var(--chalk-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="lesson-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Сэдэв, томьёо, асуулт хайх..."
                    className="w-full h-11 pl-10 pr-9 rounded-lg bg-[var(--board-deep)]/85 border border-white/20 text-sm text-[var(--chalk)] placeholder:text-[var(--chalk-muted)]/80 focus:border-[var(--mark)]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Хайлт цэвэрлэх"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--chalk-muted)] hover:text-[var(--chalk)] cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-[1160px] w-full mx-auto px-4 sm:px-6 py-7 sm:py-9">
        {view === 'lessons' && (
          <div className="flex flex-col lg:flex-row items-start gap-7 lg:gap-8">
            {/* Subject Sidebar (horizontal scroll on mobile, vertical rail on desktop) */}
            <aside
              aria-label="Хичээлүүд"
              className="w-full lg:w-64 lg:shrink-0 lg:sticky lg:top-6"
            >
              {/* Mobile horizontal subject tabs */}
              <div className="flex lg:hidden items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {CURRICULUM.map((subject) => {
                  const isActive = !normalizedQuery && subject.id === activeSubject.id;
                  const qIds = subject.topics.flatMap((t) => getTopicQuestionIds(t));
                  const solved = qIds.filter((id) => progress[id]).length;
                  return (
                    <button
                      key={subject.id}
                      type="button"
                      onClick={() => {
                        setActiveSubjectId(subject.id);
                        setSearchQuery('');
                      }}
                      aria-pressed={isActive}
                      className={`h-10 px-3.5 text-sm rounded-lg border transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer ${
                        isActive
                          ? 'bg-[var(--mark)] text-[var(--mark-ink)] border-[var(--mark)] font-semibold'
                          : 'bg-[var(--surface)] text-[var(--ink)] border-[var(--line)] hover:bg-[var(--surface-subtle)] font-medium'
                      }`}
                    >
                      <span>{subject.name}</span>
                      <span
                        className={`font-mono-math text-xs ${
                          isActive ? 'text-[var(--mark-ink)]/75' : 'text-[var(--ink-muted)]'
                        }`}
                      >
                        {solved}/{qIds.length}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Desktop subject rail */}
              <div className="hidden lg:block bg-[var(--surface)] border border-[var(--line)] rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-[var(--line)] flex items-center justify-between">
                  <span className="text-xs font-medium text-[var(--ink-muted)]">
                    Хичээлүүд
                  </span>
                  <span className="text-xs font-mono-math text-[var(--ink-muted)]">
                    {CURRICULUM.length}
                  </span>
                </div>
                <div className="divide-y divide-[var(--line)]/60">
                  {CURRICULUM.map((subject) => {
                    const isActive = !normalizedQuery && subject.id === activeSubject.id;
                    const qIds = subject.topics.flatMap((t) => getTopicQuestionIds(t));
                    const solved = qIds.filter((id) => progress[id]).length;
                    const pct = Math.round((solved / qIds.length) * 100);

                    return (
                      <button
                        key={subject.id}
                        type="button"
                        onClick={() => {
                          setActiveSubjectId(subject.id);
                          setSearchQuery('');
                        }}
                        aria-pressed={isActive}
                        className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[var(--mark)] text-[var(--mark-ink)]'
                            : 'bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[15px] font-semibold truncate">
                            {subject.name}
                          </span>
                          <span
                            className={`font-mono-math text-xs shrink-0 ${
                              isActive ? 'text-[var(--mark-ink)]/80' : 'text-[var(--ink-muted)]'
                            }`}
                          >
                            {subject.topics.length}
                          </span>
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <div
                            className={`flex-1 h-1.5 rounded-full overflow-hidden ${
                              isActive ? 'bg-[var(--mark-ink)]/15' : 'bg-[var(--surface-subtle)]'
                            }`}
                          >
                            <div
                              className={`h-full transition-all duration-300 ${
                                isActive
                                  ? 'bg-[var(--mark-ink)]'
                                  : 'bg-[var(--board)] dark:bg-[var(--mark)]'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span
                            className={`font-mono-math text-[11px] shrink-0 ${
                              isActive ? 'text-[var(--mark-ink)]/80' : 'text-[var(--ink-muted)]'
                            }`}
                          >
                            {solved}/{qIds.length}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>

            {/* Active Subject or Search Results */}
            <div className="flex-1 min-w-0 w-full space-y-5">
              {/* Section Heading + Filters */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[var(--line)]">
                <div>
                  {normalizedQuery ? (
                    <>
                      <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">
                        Хайлтын үр дүн
                      </h2>
                      <p className="mt-1 text-sm text-[var(--ink-muted)]">
                        «{searchQuery.trim()}» ·{' '}
                        <span className="font-mono-math">{displayedTopics.length} сэдэв</span>
                      </p>
                    </>
                  ) : (
                    <>
                      <h2 className="font-display text-2xl sm:text-[26px] font-semibold text-[var(--ink)]">
                        {activeSubject.name}
                      </h2>
                      <p className="mt-1 text-sm text-[var(--ink-muted)] max-w-[60ch]">
                        {activeSubject.description}
                      </p>
                      <p className="mt-1.5 text-xs text-[var(--ink-muted)] font-mono-math">
                        {activeSubject.topics.length} сэдэв · {activeSubjectStats.solved}/
                        {activeSubjectStats.total} асуулт зөв
                      </p>
                    </>
                  )}
                </div>

                {!normalizedQuery && (
                  <button
                    type="button"
                    onClick={() => handleStartQuizForSubject(activeSubject.id)}
                    className="h-10 px-4 text-sm font-medium rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
                  >
                    <Shuffle className="w-4 h-4 text-[var(--ink-muted)]" aria-hidden="true" />
                    <span>Шалгалт авах</span>
                  </button>
                )}
              </div>

              {/* Filter Segmented Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  role="group"
                  aria-label="Сэдэв шүүх"
                  className="inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--surface)] border border-[var(--line)]"
                >
                  {(
                    [
                      { id: 'all', label: 'Бүгд' },
                      { id: 'unsolved', label: 'Үлдсэн' },
                      { id: 'solved', label: 'Дуусгасан' },
                    ] as const
                  ).map((f) => {
                    const active = topicFilter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setTopicFilter(f.id)}
                        aria-pressed={active}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[var(--board)] text-[var(--chalk)]'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {f.label}
                      </button>
                    );
                  })}
                </div>

                {normalizedQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] underline underline-offset-4 cursor-pointer"
                  >
                    Хайлт арилгах
                  </button>
                )}
              </div>

              {/* Topic List */}
              {displayedTopics.length === 0 ? (
                <div className="bg-[var(--surface)] border border-[var(--line)] rounded-xl p-10 text-center">
                  <p className="font-display text-lg font-semibold text-[var(--ink)]">
                    Тохирох сэдэв олдсонгүй
                  </p>
                  <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
                    Шүүлтүүр эсвэл хайх үгээ өөрчилж үзнэ үү.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setTopicFilter('all');
                    }}
                    className="mt-5 h-10 px-4 text-sm font-medium rounded-lg bg-[var(--board)] text-[var(--chalk)] hover:bg-[var(--board-deep)] transition-colors cursor-pointer"
                  >
                    Бүгдийг харуулах
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {displayedTopics.map((topic, idx) => (
                    <TopicCard
                      key={topic.id}
                      topic={topic}
                      index={idx}
                      subjectLabel={normalizedQuery ? subjectMap[topic.subjectId] : undefined}
                      progress={progress}
                      isBookmarked={bookmarks.includes(topic.id)}
                      onSolved={handleSolved}
                      onToggleBookmark={handleToggleBookmark}
                      defaultOpenQuestions={false}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {view === 'quiz' && (
          <QuizMode initialSubjectId={quizSubjectId} onSolved={handleSolved} />
        )}

        {view === 'bookmarks' && (
          <section className="max-w-3xl mx-auto space-y-5">
            <div className="pb-4 border-b border-[var(--line)]">
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--ink)]">
                Тэмдэглэсэн сэдвүүд
              </h1>
              <p className="mt-1 text-sm text-[var(--ink-muted)] font-mono-math">
                Нийт {bookmarkedTopics.length} сэдэв
              </p>
            </div>

            {bookmarkedTopics.length === 0 ? (
              <div className="bg-[var(--surface)] border border-[var(--line)] rounded-xl p-10 text-center">
                <Bookmark
                  className="w-8 h-8 text-[var(--ink-muted)] mx-auto mb-3"
                  aria-hidden="true"
                />
                <p className="font-display text-lg font-semibold text-[var(--ink)]">
                  Одоогоор тэмдэглэсэн сэдэв алга
                </p>
                <p className="mt-1.5 text-sm text-[var(--ink-muted)] max-w-md mx-auto">
                  Дахин давтах шаардлагатай сэдвийн баруун дээд булангийн тэмдэглэх товчийг
                  дарж хадгалаарай.
                </p>
                <button
                  type="button"
                  onClick={() => setView('lessons')}
                  className="mt-5 h-10 px-5 text-sm font-medium rounded-lg bg-[var(--board)] text-[var(--chalk)] hover:bg-[var(--board-deep)] transition-colors cursor-pointer"
                >
                  Хичээлүүд рүү очих
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {bookmarkedTopics.map((topic, idx) => (
                  <TopicCard
                    key={topic.id}
                    topic={topic}
                    index={idx}
                    subjectLabel={subjectMap[topic.subjectId]}
                    progress={progress}
                    isBookmarked={true}
                    onSolved={handleSolved}
                    onToggleBookmark={handleToggleBookmark}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {view === 'progress' && (
          <ProgressView
            progress={progress}
            bookmarks={bookmarks}
            onSelectSubject={handleJumpToSubject}
            onStartQuiz={handleStartQuizForSubject}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      {/* Clean quiet footer */}
      <footer className="mt-auto border-t border-[var(--line)] bg-[var(--surface)]/60">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <span>8-р ангийн хичээл</span>
          <span>Бүх явц, тэмдэглэл таны төхөөрөмж дээр хадгалагдана</span>
        </div>
      </footer>
    </div>
  );
}
