import { useMemo, useState } from 'react';
import { Check, Copy, Folder, FolderOpen, Lock, Play, Search } from 'lucide-react';
import {
  LONG_PROGRAMS,
  PROGRAMS_50,
  type ProgramCategory,
} from '../data/programs';

interface ProgramsSectionProps {
  isLoggedIn: boolean;
  onRunProgram: (title: string, code: string, sampleOutput?: string) => void;
  onUnlockClick: () => void;
}

const CATEGORIES: Array<'All' | ProgramCategory> = [
  'All',
  'Basics',
  'Math & Logic',
  'Loops',
  'Strings',
  'Lists & Dicts',
  'Functions',
];

export default function ProgramsSection({
  isLoggedIn,
  onRunProgram,
  onUnlockClick,
}: ProgramsSectionProps) {
  const [folderOpen, setFolderOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProgramCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const filteredPrograms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PROGRAMS_50.filter((prog) => {
      const catMatch = selectedCategory === 'All' || prog.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        prog.title.toLowerCase().includes(q) ||
        prog.description.toLowerCase().includes(q) ||
        prog.code.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const handleCopy = async (key: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section id="programs" className="border-t border-blue-200/70 py-14">
      <div className="mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-[#0b1f4d] sm:text-3xl">
          Python Programs
        </h2>
        <p className="mt-1 text-sm text-[#3f568a]">
          Open the 50-program practice folder or explore full multi-function Python projects below.
        </p>
      </div>

      {!isLoggedIn ? (
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-[#bcd0f5] bg-white p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#1d4ed8]" aria-hidden="true" />
            <div>
              <h3 className="text-base font-bold text-[#0b1f4d]">
                50 Python programs &amp; long projects are gated
              </h3>
              <p className="mt-0.5 text-sm text-[#3f568a]">
                Sign up or log in to open the Python Programs folder and run every example live.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onUnlockClick}
            className="shrink-0 cursor-pointer whitespace-nowrap rounded-lg bg-[#1d4ed8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1e40af]"
          >
            Sign up to unlock
          </button>
        </div>
      ) : (
        <>
          {/* Interactive Folder Trigger matching classic folder tab design */}
          <div className="mb-8 flex flex-col items-center">
            <button
              type="button"
              onClick={() => setFolderOpen((prev) => !prev)}
              aria-expanded={folderOpen}
              className="group w-full max-w-sm cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d4ed8]"
            >
              <span className="block h-4.5 w-28 rounded-t-xl border border-b-0 border-[#bcd0f5] bg-white transition-colors group-hover:bg-blue-50" />
              <div className="flex items-center gap-4 rounded-b-xl rounded-tr-xl border border-[#bcd0f5] bg-white p-5 transition-colors group-hover:border-[#1d4ed8]">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#1d4ed8]">
                  {folderOpen ? (
                    <FolderOpen className="h-6 w-6" aria-hidden="true" />
                  ) : (
                    <Folder className="h-6 w-6" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-base font-bold text-[#0b1f4d]">Python Programs</div>
                  <div className="mt-0.5 text-xs text-[#3f568a] tabular-nums">
                    50 programs <span aria-hidden="true">·</span>{' '}
                    {folderOpen ? 'tap to close' : 'tap to open'}
                  </div>
                </div>
              </div>
            </button>
          </div>

          {folderOpen && (
            <div className="mb-14">
              {/* Filter & Search Toolbar */}
              <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-blue-50 p-1">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                        selectedCategory === cat
                          ? 'bg-[#1d4ed8] text-white'
                          : 'text-[#3f568a] hover:text-[#0b1f4d]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="relative w-full md:w-64">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#3f568a]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search 50 programs..."
                    aria-label="Search 50 Python programs"
                    className="w-full rounded-lg border border-[#bcd0f5] bg-white py-2 pr-3 pl-9 text-sm text-[#0b1f4d] focus:border-[#1d4ed8] focus:outline-none"
                  />
                </div>
              </div>

              {filteredPrograms.length === 0 ? (
                <div className="rounded-xl border border-[#bcd0f5] bg-white p-8 text-center text-sm text-[#3f568a]">
                  No programs matched your search. Try another keyword or clear filters.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {filteredPrograms.map((prog) => {
                    const key = `prog-${prog.id}`;
                    const isCopied = copiedKey === key;
                    return (
                      <article
                        key={prog.id}
                        className="flex flex-col justify-between rounded-xl border border-[#bcd0f5] bg-white p-4"
                      >
                        <div>
                          <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-[#3f568a] tabular-nums">
                            <span>
                              Program {String(prog.id).padStart(2, '0')} <span aria-hidden="true">·</span>{' '}
                              {prog.category}
                            </span>
                          </div>
                          <h3 className="text-base font-bold text-[#0b1f4d]">{prog.title}</h3>
                          <p className="mt-1 text-xs leading-relaxed text-[#3f568a]">
                            {prog.description}
                          </p>
                          <pre className="mt-3 overflow-x-auto rounded-lg border border-blue-100 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-[#0b1f4d]">
                            <code>{prog.code}</code>
                          </pre>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => handleCopy(key, prog.code)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-blue-200 px-2.5 py-1.5 text-xs font-medium text-[#3f568a] transition-colors hover:bg-blue-50 hover:text-[#0b1f4d]"
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                Copy
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              onRunProgram(
                                `Program ${String(prog.id).padStart(2, '0')}: ${prog.title}`,
                                prog.code,
                                prog.sampleOutput
                              )
                            }
                            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md bg-[#1d4ed8] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1e40af]"
                          >
                            <Play className="h-3 w-3" aria-hidden="true" />
                            Run program
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Long Python Programs */}
          <div className="mt-10">
            <div className="mb-6">
              <h3 className="text-xl font-bold tracking-tight text-[#0b1f4d] sm:text-2xl">
                Long Python Programs
              </h3>
              <p className="mt-1 text-sm text-[#3f568a]">
                Complete multi-function scripts demonstrating real-world data structures and logic.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {LONG_PROGRAMS.map((lp) => {
                const key = `long-${lp.id}`;
                const isCopied = copiedKey === key;
                return (
                  <article
                    key={lp.id}
                    className="flex flex-col justify-between rounded-xl border border-[#bcd0f5] bg-white p-5"
                  >
                    <div>
                      <div className="mb-1.5 text-xs font-medium text-[#3f568a] tabular-nums">
                        {lp.topic} <span aria-hidden="true">·</span> {lp.lines} lines
                      </div>
                      <h4 className="text-lg font-bold text-[#0b1f4d]">{lp.title}</h4>
                      <p className="mt-1 text-sm text-[#3f568a]">{lp.description}</p>
                      <pre className="mt-3 max-h-64 overflow-auto rounded-lg border border-blue-100 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-[#0b1f4d]">
                        <code>{lp.code}</code>
                      </pre>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-blue-100 pt-3.5">
                      <button
                        type="button"
                        onClick={() => handleCopy(key, lp.code)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-blue-200 px-3 py-1.5 text-xs font-medium text-[#3f568a] transition-colors hover:bg-blue-50 hover:text-[#0b1f4d]"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            Copy code
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onRunProgram(lp.title, lp.code, lp.sampleOutput)}
                        className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1d4ed8] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1e40af]"
                      >
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        Run &amp; edit
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
