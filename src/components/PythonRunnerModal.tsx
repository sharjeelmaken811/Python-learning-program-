import { useEffect, useState } from 'react';
import { Check, Copy, Play, RotateCcw, X } from 'lucide-react';
import { runPythonSnippet } from '../utils/pythonRunner';

interface PythonRunnerModalProps {
  title: string;
  initialCode: string;
  sampleOutput?: string;
  onClose: () => void;
}

export default function PythonRunnerModal({
  title,
  initialCode,
  sampleOutput,
  onClose,
}: PythonRunnerModalProps) {
  const [code, setCode] = useState(initialCode);
  const [result, setResult] = useState(() => runPythonSnippet(initialCode));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCode(initialCode);
    setResult(runPythonSnippet(initialCode));
  }, [initialCode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="runner-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#bcd0f5] bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-blue-100 bg-blue-50/70 px-5 py-3.5">
          <div>
            <h3 id="runner-modal-title" className="text-base font-bold text-[#0b1f4d]">
              {title}
            </h3>
            <p className="text-xs text-[#3f568a]">
              Edit the code below and click Run code to test changes immediately.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Python runner"
            className="cursor-pointer rounded-lg p-1.5 text-[#3f568a] transition-colors hover:bg-white hover:text-[#0b1f4d]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid flex-1 grid-cols-1 divide-y divide-blue-100 overflow-y-auto md:grid-cols-2 md:divide-x md:divide-y-0">
          <div className="flex flex-col p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#3f568a]">Python Code</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-blue-200 px-2.5 py-1 text-xs font-medium text-[#0b1f4d] hover:bg-blue-50"
                >
                  {copied ? (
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
                  onClick={() => {
                    setCode(initialCode);
                    setResult(runPythonSnippet(initialCode));
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-blue-200 px-2.5 py-1 text-xs font-medium text-[#3f568a] hover:bg-blue-50 hover:text-[#0b1f4d]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset
                </button>
              </div>
            </div>

            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              rows={13}
              className="w-full flex-1 resize-none rounded-lg border border-[#bcd0f5] bg-slate-50 p-3 font-mono text-xs leading-relaxed text-[#0b1f4d] focus:border-[#1d4ed8] focus:bg-white focus:outline-none sm:text-sm"
            />
          </div>

          <div className="flex flex-col bg-slate-950 p-4 text-slate-100">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">Live Output</span>
              <button
                type="button"
                onClick={() => setResult(runPythonSnippet(code))}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#1d4ed8] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1e40af]"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                Run code
              </button>
            </div>

            <div className="flex-1 rounded-lg border border-slate-800 bg-slate-900/70 p-3">
              {result.error ? (
                <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-rose-300">
                  {result.error}
                </pre>
              ) : (
                <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-emerald-300 sm:text-sm">
                  {result.output.length > 0 ? result.output.join('\n') : '(No print output)'}
                </pre>
              )}
            </div>

            {sampleOutput && (
              <div className="mt-3 border-t border-slate-800 pt-3">
                <div className="mb-1 text-[11px] font-medium text-slate-400">
                  Expected initial output
                </div>
                <pre className="whitespace-pre-wrap font-mono text-xs text-slate-300">
                  {sampleOutput}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
