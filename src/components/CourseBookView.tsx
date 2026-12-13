import React, { useEffect, useState } from 'react';
import { ArrowLeft, Download, Printer } from 'lucide-react';
import { api } from '../lib/api';
import { t } from '../data/i18n';
import { SectionDetails } from './SectionDetails';

interface CourseBookViewProps {
  courseId: string;
  lang: 'en';
  onBack: () => void;
}

export const CourseBookView: React.FC<CourseBookViewProps> = ({ courseId, lang, onBack }) => {
  const [data, setData] = useState<Awaited<ReturnType<typeof api.course>> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api.course(courseId)
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch(() => {
        if (!cancelled) setError(t(lang, 'courseUnavailable'));
      });
    return () => {
      cancelled = true;
    };
  }, [courseId, lang]);

  function downloadBook() {
    if (!data) return;
    const course = data.course;
    const lines = [`# ${course.title}`, '', `**Level:** ${data.course.level}`, '', course.description, ''];
    data.modules.forEach((module, moduleIndex) => {
      lines.push(`## Module ${moduleIndex + 1}: ${module.title}`, '');
      module.lessons.forEach((lesson, lessonIndex) => {
        const text = lesson;
        lines.push(`### Lesson ${lessonIndex + 1}: ${text.title}`, '', `**Summary:** ${text.summary}`, '', text.body, '');
        if (text.exercise) lines.push(`**Exercise:** ${text.exercise}`, '');
        lines.push('---', '');
      });
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${data.course.slug}-course-book.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  if (error) {
    return <div className="sage-card p-8 text-center text-sm text-rose-300">{error}</div>;
  }
  if (!data) {
    return <div className="sage-card p-10 text-center text-sm opacity-70">{t(lang, 'loadingCourses')}</div>;
  }

  const course = data.course;
  const totalLessons = data.modules.reduce((sum, module) => sum + module.lessons.length, 0);

  return (
    <div className="space-y-5">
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
            onClick={downloadBook}
            className="inline-flex items-center gap-2 rounded-full bg-violet-400 px-3 py-1.5 text-[11px] font-black text-[#06040C]"
          >
            <Download size={13} /> Download .md
          </button>
        </div>
      </div>

      <div className="print-only text-xs opacity-70">
        {course.title} • {data.course.level} • {totalLessons} lessons
      </div>

      <div className="sage-card p-6 space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider opacity-60">
          <span>{course.topic}</span>
          <span>•</span>
          <span>{totalLessons} {t(lang, 'lessons')}</span>
          <span>•</span>
          <span>{data.course.xpReward} XP</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-3xl sm:text-4xl font-black leading-tight">{course.title}</h1>
          <SectionDetails
            label={course.title}
            details={`${course.description} This course has ${totalLessons} lessons and ${data.course.xpReward} XP.`}
          />
        </div>
        <p className="text-sm opacity-80 max-w-4xl leading-6">{course.description}</p>
      </div>

      {data.modules.map((module, moduleIndex) => (
        <section key={module.id} className="space-y-3 pt-2">
          <div className="sage-card p-5">
            <div className="text-[11px] font-black uppercase tracking-wider text-violet-600 dark:text-violet-300">
              Module {moduleIndex + 1}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-black mt-1">{module.title}</h2>
              <SectionDetails
                label={`Module: ${module.title}`}
                details={`${module.description ?? 'This module covers the concepts and practice for this part of the course.'} It contains ${module.lessons.length} lesson${module.lessons.length === 1 ? '' : 's'}.`}
              />
            </div>
            {module.description && <p className="text-sm opacity-75 mt-1">{module.description}</p>}
          </div>
          {module.lessons.map((lesson, lessonIndex) => {
            const text = lesson;
            return (
              <article key={lesson.id} className="lesson-book-article sage-card p-5 sm:p-6 space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider opacity-60">
                  Lesson {lessonIndex + 1} • {lesson.xp} XP
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-black leading-snug">{text.title}</h3>
                  <SectionDetails
                    label={`Lesson: ${text.title}`}
                    details={`${text.summary} This lesson is worth ${text.xp} XP${text.exercise ? ' and includes a practice exercise' : ''}.`}
                  />
                </div>
                <p className="text-sm opacity-80">{text.summary}</p>
                <div className="prose prose-invert max-w-none text-sm leading-7 whitespace-pre-line">
                  {text.body}
                </div>
                {text.exercise && (
                  <div className="rounded-2xl border border-violet-400/30 bg-violet-500/10 p-4">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-violet-700 dark:text-violet-300 mb-1.5">
                      Exercise
                    </div>
                    <p className="text-sm leading-6">{text.exercise}</p>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      ))}
    </div>
  );
};