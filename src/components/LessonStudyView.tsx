import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Cpu,
  Download,
  GraduationCap,
  Lock,
  Printer,
  Sparkles,
} from 'lucide-react';
import { api, type LessonCompleteResponse, type LessonQuiz } from '../lib/api';
import type { UserProgress } from '../data/progress';
import type { Language } from '../data/i18n';
import { t } from '../data/i18n';
import { SectionDetails } from './SectionDetails';

interface LessonStudyViewProps {
  lesson: {
    id: string;
    title: string;
    summary: string;
    body: string;
    exercise: string;
    labId: string | null;
    xp: number;
  };
  courseTitle: string;
  courseLevel: 'beginner' | 'intermediate' | 'advanced';
  lang: Language;
  user: { id: string; name: string; role: 'learner' | 'admin' } | null;
  progress: UserProgress;
  onBack: () => void;
  onComplete: (data: LessonCompleteResponse) => void;
  onOpenLab: (lesson: LessonStudyViewProps['lesson']) => void;
  onSignIn: () => void;
  testOnly?: boolean;
  onBackToTheory?: () => void;
  onOpenTest?: () => void;
}

type Tab = 'theory' | 'test';

export const LessonStudyView: React.FC<LessonStudyViewProps> = ({
  lesson,
  courseTitle,
  courseLevel,
  lang,
  user,
  progress,
  onBack,
  onComplete,
  onOpenLab,
  onSignIn,
  testOnly = false,
  onBackToTheory,
  onOpenTest,
}) => {
  const [tab, setTab] = useState<Tab>(testOnly ? 'test' : 'theory');
  const [quiz, setQuiz] = useState<LessonQuiz | null>(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<{
    passed: boolean;
    attempts: number;
    results: { id: string; correct: boolean }[];
    explanations: { id: string; explanation: string }[];
  } | null>(null);
  const [completing, setCompleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isCompleted = progress.completedLessons.includes(lesson.id);
  const quizBlocked = Boolean(quiz && !quiz.passed && !isCompleted);

  useEffect(() => {
    let cancelled = false;
    setQuiz(null);
    setAnswers({});
    setFeedback(null);
    setQuizLoading(true);
    api.lessonQuiz(lesson.id)
      .then((data) => { if (!cancelled) setQuiz(data.quiz); })
      .catch(() => { if (!cancelled) setQuiz(null); })
      .finally(() => { if (!cancelled) setQuizLoading(false); });
    return () => { cancelled = true; };
  }, [lesson.id, isCompleted]);

  const allAnswered = useMemo(
    () => !quiz || quiz.questions.every((question) => answers[question.id] !== undefined),
    [answers, quiz],
  );

  async function handleSubmitQuiz() {
    if (!user) {
      setError(t(lang, 'loginToTrack'));
      return;
    }
    setQuizSubmitting(true);
    setError(null);
    try {
      const result = await api.submitLessonQuiz(lesson.id, answers);
      setFeedback(result);
      if (result.passed) {
        setQuiz((current) => current ? { ...current, passed: true, attempts: result.attempts } : current);
      }
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : t(lang, 'lessonError'));
    } finally {
      setQuizSubmitting(false);
    }
  }

  async function handleComplete() {
    if (!user) {
      setError(t(lang, 'loginToTrack'));
      return;
    }
    if (quizBlocked) {
      setError(t(lang, 'quizRequired'));
      return;
    }
    setCompleting(true);
    setError(null);
    try {
      const data = await api.completeLesson(lesson.id);
      onComplete(data);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : t(lang, 'lessonError'));
    } finally {
      setCompleting(false);
    }
  }

  function downloadStudyPack() {
    const lines = [
      `# ${lesson.title}`,
      '',
      `**Course:** ${courseTitle}`,
      `**Level:** ${courseLevel}`,
      `**XP:** ${lesson.xp}`,
      '',
      '## Summary',
      '',
      lesson.summary,
      '',
      '## Theory',
      '',
      lesson.body,
    ];
    if (lesson.exercise) {
      lines.push('', '## Exercise', '', lesson.exercise);
    }
    if (quiz) {
      lines.push('', '## Test', '');
      quiz.questions.forEach((question, index) => {
        lines.push(`${index + 1}. ${question.question}`);
        question.options.forEach((option, optionIndex) => {
          lines.push(`   ${String.fromCharCode(97 + optionIndex)}. ${option}`);
        });
        lines.push('');
      });
      lines.push('---', 'Answer key and progress are handled inside Cute Qubit.');
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${lesson.id}-study-pack.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-violet-300"
        >
          <ArrowLeft size={14} /> {t(lang, 'backToCourses')}
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white/70 px-3 py-1.5 text-[11px] font-bold text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
          >
            <Printer size={13} /> Print / PDF
          </button>
          <button
            type="button"
            onClick={downloadStudyPack}
            className="inline-flex items-center gap-2 rounded-full bg-violet-400 px-3 py-1.5 text-[11px] font-black text-[#06040C]"
          >
            <Download size={13} /> Download .md
          </button>
        </div>
      </div>

      <div className="print-only text-xs opacity-70">
        {courseTitle} • {lesson.title} • {courseLevel}
      </div>

      <div className="sage-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider opacity-60">
              <span>{courseTitle}</span>
              <span>•</span>
              <span>{lesson.xp} XP</span>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-black text-emerald-200">
                  <CheckCircle2 size={11} /> {t(lang, 'completed')}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl sm:text-3xl font-black leading-tight">{lesson.title}</h2>
              <SectionDetails
                label={lesson.title}
                details={`${lesson.summary} This lesson is worth ${lesson.xp} XP${lesson.labId ? ' and includes a guided lab' : ''}. Complete the practice quiz to record it.`}
              />
            </div>
            <p className="text-sm opacity-80 max-w-3xl">{lesson.summary}</p>
          </div>
          <div className="flex rounded-full border border-white/10 bg-white/5 p-1 text-[11px] font-bold">
            {testOnly ? (
              <button
                type="button"
                onClick={onBackToTheory ?? (() => setTab('theory'))}
                className="rounded-full px-3 py-1.5 text-slate-300 transition hover:text-white"
              >
                Back to theory
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setTab('theory')}
                  className={`rounded-full px-3 py-1.5 transition ${tab === 'theory' ? 'bg-violet-400 text-[#06040C]' : 'text-slate-300 hover:text-white'}`}
                >
                  Theory
                </button>
                <button
                  type="button"
                  onClick={() => setTab('test')}
                  className={`rounded-full px-3 py-1.5 transition ${tab === 'test' ? 'bg-violet-400 text-[#06040C]' : 'text-slate-300 hover:text-white'}`}
                >
                  Test
                </button>
              </>
            )}
          </div>
        </div>

        {tab === 'theory' && (
          <div className="space-y-4">
            <div className="prose prose-invert max-w-3xl text-sm leading-7 whitespace-pre-line">
              {lesson.body}
            </div>

            {lesson.exercise && (
              <div className="rounded-2xl border border-violet-400/30 bg-violet-500/10 p-4 print-page">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-violet-700 dark:text-violet-300 mb-1.5">
                  <Sparkles size={14} /> {t(lang, 'exercise')}
                </div>
                <p className="text-sm leading-6">{lesson.exercise}</p>
                <div className="mt-3 hidden print-block space-y-2">
                  <div className="worksheet-line" />
                  <div className="worksheet-line" />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/10 no-print">
              {lesson.labId ? (
                <button
                  type="button"
                  onClick={() => onOpenLab(lesson)}
                  className="inline-flex items-center gap-2 rounded-full bg-violet-400 px-4 py-2 text-xs font-black text-[#06040C]"
                >
                  <Cpu size={15} /> {t(lang, 'openLab')}
                </button>
              ) : (
                <span className="inline-flex items-center gap-2 text-xs opacity-50">
                  <BookOpen size={14} /> {t(lang, 'noLab')}
                </span>
              )}
              {onOpenTest && (
                <button
                  type="button"
                  onClick={onOpenTest}
                  className="inline-flex items-center gap-2 rounded-full border border-sky-400/40 px-3 py-2 text-xs font-bold text-sky-200 transition hover:bg-sky-400/10"
                >
                  <GraduationCap size={14} /> Open full test page
                </button>
              )}
              {!user && <span className="inline-flex items-center gap-1.5 text-xs opacity-60"><Lock size={13} /> {t(lang, 'loginToTrack')}</span>}
              <button
                type="button"
                onClick={handleComplete}
                disabled={!user || completing || quizBlocked}
                className="ml-auto inline-flex items-center gap-2 rounded-full bg-emerald-400 px-4 py-2 text-xs font-black text-[#06040C] disabled:opacity-50"
              >
                {isCompleted ? <><CheckCircle2 size={14} /> {t(lang, 'completed')}</> : completing ? t(lang, 'saving') : quizBlocked ? t(lang, 'quizRequired') : t(lang, 'markComplete')}
              </button>
            </div>
            {error && <p className="text-xs text-rose-200 no-print">{error}</p>}
          </div>
        )}

        {tab === 'test' && (
          <div className="space-y-4">
            {!user && (
              <div className="rounded-2xl border border-violet-400/40 bg-violet-500/10 p-4">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-violet-700 dark:text-violet-300 mb-1">
                  <Lock size={14} /> {t(lang, 'signInToSubmit')}
                </div>
                <p className="text-xs leading-5 opacity-85">
                  {t(lang, 'signInToSubmitBody')}
                </p>
                <button
                  type="button"
                  onClick={onSignIn}
                  className="mt-2 rounded-full bg-violet-400 px-3 py-1.5 text-[11px] font-black text-[#06040C]"
                >
                  {t(lang, 'signIn')}
                </button>
              </div>
            )}

            <div className="rounded-2xl border border-sky-400/30 bg-sky-500/10 p-4">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-sky-200 mb-1.5">
                <GraduationCap size={14} /> {t(lang, 'lessonQuiz')}
              </div>
              <p className="text-xs leading-5 opacity-80">
                Answer the questions, then submit. You need to pass before you can mark the lesson complete.
              </p>
            </div>

            {quizLoading && <p className="text-xs opacity-70">{t(lang, 'lessonQuizLoading')}</p>}
            {quiz && (
              <div className="space-y-4">
                {quiz.questions.map((question, index) => {
                  const answer = feedback?.results.find((result) => result.id === question.id);
                  const explanation = feedback?.explanations.find((item) => item.id === question.id)?.explanation;
                  return (
                    <div key={question.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2">
                      <p className="text-sm font-bold">{index + 1}. {question.question}</p>
                      <div className="grid gap-1">
                        {question.options.map((option, optionIndex) => (
                          <label key={optionIndex} className="flex items-start gap-2 text-xs">
                            <input
                              type="radio"
                              name={`quiz-${question.id}`}
                              checked={answers[question.id] === optionIndex}
                              onChange={() => setAnswers((current) => ({ ...current, [question.id]: optionIndex }))}
                              className="mt-1 accent-violet-400"
                            />
                            <span>{option}</span>
                          </label>
                        ))}
                      </div>
                      {answer && !answer.correct && explanation && (
                        <p className="text-[11px] text-rose-200">{explanation}</p>
                      )}
                    </div>
                  );
                })}
                <div className="flex flex-wrap items-center gap-2 no-print">
                  <button
                    type="button"
                    disabled={quizSubmitting || !allAnswered || !user}
                    onClick={handleSubmitQuiz}
                    className="rounded-full bg-sky-400 px-4 py-2 text-[11px] font-black text-[#06040C] disabled:opacity-50"
                  >
                    {quizSubmitting ? t(lang, 'checkingAnswers') : t(lang, 'checkAnswers')}
                  </button>
                  {feedback && !feedback.passed && <span className="text-[11px] text-rose-200">{t(lang, 'quizNotQuite')}</span>}
                  {quiz.passed && <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-200"><CheckCircle2 size={13} /> {t(lang, 'quizPassed')}</span>}
                </div>
              </div>
            )}
            {error && <p className="text-xs text-rose-200">{error}</p>}

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10 no-print">
              <button
                type="button"
                onClick={handleComplete}
                disabled={!user || completing || quizBlocked}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-4 py-2 text-xs font-black text-[#06040C] disabled:opacity-50"
              >
                {isCompleted ? <><CheckCircle2 size={14} /> {t(lang, 'completed')}</> : completing ? t(lang, 'saving') : quizBlocked ? t(lang, 'quizRequired') : t(lang, 'markComplete')}
              </button>
              {!user && <span className="text-[11px] opacity-60">Sign in to save completion.</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
