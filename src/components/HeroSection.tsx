import { useState } from 'react';
import { Play, RotateCcw, Code2 } from 'lucide-react';
import { runPythonSnippet } from '../utils/pythonRunner';

interface HeroSectionProps {
  isLoggedIn: boolean;
  userName?: string;
  onStartClick: () => void;
}

const DEFAULT_HERO_CODE = `name = "World"
print(f"Hello, {name}!")
for step in range(1, 4):
    print("Step", step, "-> Python ready")`;

export default function HeroSection({ isLoggedIn, userName, onStartClick }: HeroSectionProps) {
  const [code, setCode] = useState(DEFAULT_HERO_CODE);
  const [runResult, setRunResult] = useState(() => runPythonSnippet(DEFAULT_HERO_CODE));
  const [imgFailed, setImgFailed] = useState(false);

  const handleRun = () => {
    setRunResult(runPythonSnippet(code));
  };

  const handleReset = () => {
    setCode(DEFAULT_HERO_CODE);
    setRunResult(runPythonSnippet(DEFAULT_HERO_CODE));
  };

  return (
    <section id="top" className="pt-10 pb-14 md:pt-14 md:pb-20">
      <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
        {/* Left Column: Value Proposition & Interactive Hello World Playground */}
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <p className="mb-3 text-sm font-medium text-[#3f568a]">
              Python learning.com <span aria-hidden="true">·</span> Sharjeel Maken
            </p>
            <h1 className="max-w-2xl text-[clamp(2.25rem,4vw,3.5rem)] font-extrabold leading-[1.1] tracking-tight text-[#0b1f4d]">
              Learn Python, step by step.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#3f568a] sm:text-lg">
              Simple lessons, hands-on practice, 50+ runnable programs, and real projects. Start from zero and write real Python code today.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartClick}
                className="cursor-pointer whitespace-nowrap rounded-lg bg-[#1d4ed8] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1e40af] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]"
              >
                {isLoggedIn ? `Continue learning, ${userName}` : 'Start learning'}
              </button>
              <a
                href="#courses"
                className="whitespace-nowrap rounded-lg border border-blue-200 bg-white px-5 py-3 text-sm font-semibold text-[#0b1f4d] transition-colors hover:bg-blue-50"
              >
                Explore curriculum
              </a>
            </div>
          </div>

          {/* Interactive Live Python Starter Card */}
          <div className="mt-8 overflow-hidden rounded-xl border border-[#bcd0f5] bg-white">
            <div className="flex items-center justify-between border-b border-blue-100 bg-blue-50/70 px-4 py-2.5">
              <span className="text-xs font-semibold text-[#0b1f4d]">
                Try Python right here <span aria-hidden="true">·</span> main.py
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium text-[#3f568a] transition-colors hover:bg-white hover:text-[#0b1f4d]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={handleRun}
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md bg-[#1d4ed8] px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-[#1e40af]"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  Run code
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 divide-y divide-blue-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              <div className="p-3">
                <label htmlFor="hero-code-editor" className="sr-only">
                  Python starter code editor
                </label>
                <textarea
                  id="hero-code-editor"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  rows={5}
                  spellCheck={false}
                  className="w-full resize-none rounded-md bg-transparent p-1 font-mono text-xs leading-relaxed text-[#0b1f4d] focus:outline-none sm:text-sm"
                />
              </div>
              <div className="bg-slate-950 p-3.5 text-slate-100">
                <div className="mb-1.5 text-[11px] font-medium text-slate-400">
                  Console Output
                </div>
                {runResult.error ? (
                  <pre className="whitespace-pre-wrap font-mono text-xs text-rose-300">
                    {runResult.error}
                  </pre>
                ) : (
                  <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-emerald-300 sm:text-sm">
                    {runResult.output.length > 0 ? runResult.output.join('\n') : '(No output)'}
                  </pre>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Editorial Workspace Visual + Quick Curriculum Summary */}
        <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#bcd0f5] bg-white lg:col-span-5">
          <div className="relative aspect-16/10 w-full overflow-hidden bg-blue-50 lg:flex-1">
            {!imgFailed ? (
              <img
                src="/src/assets/images/hero_python_workspace_1797096712078.jpg"
                alt="Minimalist royal blue coding desk workspace for learning Python"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[220px] flex-col items-center justify-center bg-gradient-to-br from-blue-600 to-blue-900 p-6 text-white">
                <Code2 className="h-12 w-12 opacity-90" aria-hidden="true" />
                <p className="mt-3 font-display text-lg font-bold">Python learning.com</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 divide-x divide-blue-100 border-t border-blue-100 bg-white">
            <div className="p-4">
              <div className="font-display text-xl font-bold text-[#0b1f4d] tabular-nums">50+</div>
              <div className="mt-0.5 text-xs text-[#3f568a]">Programs</div>
            </div>
            <div className="p-4">
              <div className="font-display text-xl font-bold text-[#0b1f4d] tabular-nums">90</div>
              <div className="mt-0.5 text-xs text-[#3f568a]">Quiz Questions</div>
            </div>
            <div className="p-4">
              <div className="font-display text-xl font-bold text-[#0b1f4d] tabular-nums">6</div>
              <div className="mt-0.5 text-xs text-[#3f568a]">Full Projects</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
