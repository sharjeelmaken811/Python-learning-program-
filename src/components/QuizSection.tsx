import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lock,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { QUIZ_TESTS } from '../data/quizzes';
import type { QuizBestScores } from '../utils/storage';

interface QuizSectionProps {
  isLoggedIn: boolean;
  bestScores: Partial<QuizBestScores>;
  onTestCompleted: (testId: 't1' | 't2' | 't3', score: number) => void;
  onUnlockClick: () => void;
}

export default function QuizSection({
  isLoggedIn,
  bestScores,
  onTestCompleted,
  onUnlockClick,
}: QuizSectionProps) {
  const [activeTestId, setActiveTestId] = useState<'t1' | 't2' | 't3'>('t1');
  const [currentIndexByTest, setCurrentIndexByTest] = useState<Record<'t1' | 't2' | 't3', number>>({
    t1: 0,
    t2: 0,
    t3: 0,
  });
  const [answersByTest, setAnswersByTest] = useState<
    Record<'t1' | 't2' | 't3', Record<number, number>>
  >({
    t1: {},
    t2: {},
    t3: {},
  });
  const [completedTests, setCompletedTests] = useState<Record<'t1' | 't2' | 't3', boolean>>({
    t1: false,
    t2: false,
    t3: false,
  });

  const activePack = QUIZ_TESTS.find((t) => t.id === activeTestId) || QUIZ_TESTS[0];
  const questions = activePack.questions;
  const currentIndex = currentIndexByTest[activeTestId];
  const currentQuestion = questions[currentIndex];
  const testAnswers = answersByTest[activeTestId];
  const selectedOption = testAnswers[currentQuestion.id];
  const hasAnswered = selectedOption !== undefined;
  const isFinished = completedTests[activeTestId];

  const correctCount = questions.reduce(
    (sum, q) => (testAnswers[q.id] === q.answerIndex ? sum + 1 : sum),
    0
  );
  const answeredCount = Object.keys(testAnswers).length;

  const handleSelectOption = (optionIdx: number) => {
    if (hasAnswered) return;
    const updatedAnswers = {
      ...testAnswers,
      [currentQuestion.id]: optionIdx,
    };
    setAnswersByTest((prev) => ({
      ...prev,
      [activeTestId]: updatedAnswers,
    }));

    if (Object.keys(updatedAnswers).length === questions.length) {
      const finalScore = questions.reduce(
        (sum, q) => (updatedAnswers[q.id] === q.answerIndex ? sum + 1 : sum),
        0
      );
      onTestCompleted(activeTestId, finalScore);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndexByTest((prev) => ({ ...prev, [activeTestId]: prev[activeTestId] + 1 }));
    } else {
      onTestCompleted(activeTestId, correctCount);
      setCompletedTests((prev) => ({ ...prev, [activeTestId]: true }));
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndexByTest((prev) => ({ ...prev, [activeTestId]: prev[activeTestId] - 1 }));
    }
  };

  const handleRestart = () => {
    setAnswersByTest((prev) => ({ ...prev, [activeTestId]: {} }));
    setCurrentIndexByTest((prev) => ({ ...prev, [activeTestId]: 0 }));
    setCompletedTests((prev) => ({ ...prev, [activeTestId]: false }));
  };

  return (
    <section id="quiz" className="border-t border-blue-200/70 py-14">
      <div className="mb-7 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-[#0b1f4d] sm:text-3xl">
          Python Quiz
        </h2>
        <p className="mt-1 text-sm text-[#3f568a]">
          Three 30-question tests covering fundamentals, data structures, functions, and OOP.
        </p>
      </div>

      {!isLoggedIn ? (
        <div className="mx-auto flex max-w-xl flex-col items-start justify-between gap-4 rounded-xl border border-[#bcd0f5] bg-white p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#1d4ed8]" aria-hidden="true" />
            <div>
              <h3 className="text-base font-bold text-[#0b1f4d]">
                Log in to take the 3-part Python quiz
              </h3>
              <p className="mt-0.5 text-sm text-[#3f568a]">
                Track your score across all 90 questions and save your best test results.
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
        <div className="mx-auto max-w-xl">
          {/* Test Selector Tabs */}
          <div className="mb-4 grid grid-cols-3 gap-1 rounded-lg bg-blue-50 p-1">
            {QUIZ_TESTS.map((pack) => {
              const best = bestScores[pack.id];
              const isActive = pack.id === activeTestId;
              return (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => setActiveTestId(pack.id)}
                  className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                    isActive
                      ? 'bg-[#1d4ed8] text-white'
                      : 'text-[#3f568a] hover:text-[#0b1f4d]'
                  }`}
                >
                  {pack.label}
                  {best !== undefined ? ` · ${best}/30` : ''}
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-[#bcd0f5] bg-white p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-blue-100 pb-4">
              <div>
                <h3 className="text-base font-bold text-[#0b1f4d]">{activePack.title}</h3>
                <p className="text-xs text-[#3f568a]">{activePack.subtitle}</p>
              </div>
              <div className="text-right text-xs font-semibold text-[#0b1f4d] tabular-nums">
                Score: {correctCount} / {questions.length}
              </div>
            </div>

            {isFinished ? (
              <div>
                <div className="rounded-lg border border-blue-100 bg-blue-50/70 p-5 text-center">
                  <div className="text-xs font-semibold text-[#3f568a]">
                    {activePack.label} Complete
                  </div>
                  <div className="mt-1 font-display text-3xl font-extrabold text-[#0b1f4d] tabular-nums">
                    {correctCount} / {questions.length} (
                    {Math.round((correctCount / questions.length) * 100)}%)
                  </div>
                  <p className="mt-1.5 text-sm text-[#3f568a]">
                    {correctCount >= 25
                      ? 'Excellent mastery of this Python module.'
                      : correctCount >= 18
                        ? 'Solid progress. Review any missed questions below and try again.'
                        : 'Good practice run. Revisit the 50 Python programs and retake this test.'}
                  </p>
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1d4ed8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1e40af]"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Retake {activePack.label}
                  </button>
                </div>

                {/* Review Missed Questions */}
                <div className="mt-5 space-y-2.5">
                  <h4 className="text-xs font-bold text-[#0b1f4d]">
                    Answer review ({questions.length} questions)
                  </h4>
                  <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                    {questions.map((q, idx) => {
                      const chosen = testAnswers[q.id];
                      const ok = chosen === q.answerIndex;
                      return (
                        <div
                          key={q.id}
                          className="rounded-lg border border-blue-100 bg-slate-50/70 p-3 text-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-semibold text-[#0b1f4d]">
                              {idx + 1}. {q.question}
                            </span>
                            {ok ? (
                              <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-emerald-700">
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Correct
                              </span>
                            ) : (
                              <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-rose-700">
                                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                Missed
                              </span>
                            )}
                          </div>
                          {!ok && (
                            <div className="mt-1 text-[#3f568a]">
                              Correct answer:{' '}
                              <span className="font-mono font-semibold text-[#0b1f4d]">
                                {q.options[q.answerIndex]}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div>
                {/* Progress Header */}
                <div className="mb-4 flex items-center justify-between text-xs text-[#3f568a] tabular-nums">
                  <span>
                    Question {currentIndex + 1} of {questions.length}
                  </span>
                  <span>{answeredCount} answered</span>
                </div>
                <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-blue-100">
                  <div
                    className="h-full rounded-full bg-[#1d4ed8] transition-all duration-200"
                    style={{
                      width: `${((currentIndex + 1) / questions.length) * 100}%`,
                    }}
                  />
                </div>

                {/* Question Prompt */}
                <h4 className="mb-4 text-base font-bold text-[#0b1f4d] sm:text-lg">
                  {currentQuestion.question}
                </h4>

                {/* Options */}
                <div className="space-y-2.5">
                  {currentQuestion.options.map((option, idx) => {
                    const isSelected = selectedOption === idx;
                    const isCorrectOption = currentQuestion.answerIndex === idx;

                    let cardStyle =
                      'border-[#bcd0f5] bg-white text-[#0b1f4d] hover:border-[#1d4ed8] hover:bg-blue-50/50';
                    let badgeText: string | null = null;

                    if (hasAnswered) {
                      if (isCorrectOption) {
                        cardStyle = 'border-2 border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold';
                        badgeText = 'Correct';
                      } else if (isSelected) {
                        cardStyle = 'border-2 border-rose-500 bg-rose-50 text-rose-900';
                        badgeText = 'Incorrect';
                      } else {
                        cardStyle = 'border-blue-100 bg-slate-50 text-[#3f568a] opacity-70';
                      }
                    }

                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={hasAnswered}
                        onClick={() => handleSelectOption(idx)}
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors disabled:cursor-default ${cardStyle}`}
                      >
                        <span className="font-mono text-xs sm:text-sm">{option}</span>
                        {badgeText === 'Correct' && (
                          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-emerald-700">
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            Correct
                          </span>
                        )}
                        {badgeText === 'Incorrect' && (
                          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-rose-700">
                            <XCircle className="h-4 w-4" aria-hidden="true" />
                            Incorrect
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Footer Controls */}
                <div className="mt-6 flex items-center justify-between gap-3 border-t border-blue-100 pt-4">
                  <button
                    type="button"
                    disabled={currentIndex === 0}
                    onClick={handlePrev}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-blue-200 px-3.5 py-2 text-xs font-semibold text-[#0b1f4d] transition-colors hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Previous
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRestart}
                      className="cursor-pointer rounded-lg px-3 py-2 text-xs font-medium text-[#3f568a] hover:bg-blue-50 hover:text-[#0b1f4d]"
                    >
                      Reset
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1e40af]"
                    >
                      {currentIndex === questions.length - 1 ? 'Finish test' : 'Next question'}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
