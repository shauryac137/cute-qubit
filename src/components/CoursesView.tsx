import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Atom,
  BookOpen,
  CheckCircle2,
  CircuitBoard,
  Download,
  FlaskConical,
  GraduationCap,
  Link2,
  Lock,
  Microscope,
  PlayCircle,
  Satellite,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { api, type CourseDetail, type CourseSummary, type Enrollment, type LessonCompleteResponse } from '../lib/api';
import type { UserProgress } from '../data/progress';
import type { Language } from '../data/i18n';
import { t } from '../data/i18n';
import type { PageId } from './HomeDashboard';
import { LessonStudyView } from './LessonStudyView';
import { LabSession } from './LabSession';
import { SectionDetails } from './SectionDetails';
import { priceForCourse } from '../data/pricing';

interface CoursesViewProps {
  lang: Language;
  user: { id: string; name: string; role: 'learner' | 'admin' } | null;
  catalog: CourseSummary[];
  enrollments: Enrollment[];
  progress: UserProgress;
  selectedCourseId: string | null;
  onSelectCourse: (id: string | null) => void;
  onEnroll: (courseId: string) => Promise<void>;
  onLessonComplete: (data: LessonCompleteResponse) => void;
  onPracticeComplete: (lessonId: string) => void;
  onRequireLogin: (courseId: string) => void;
  onNavigate: (page: PageId) => void;
  onOpenCourseBook: (courseId: string) => void;
}

type LevelFilter = 'all' | CourseSummary['level'];

const LEVELS: { value: LevelFilter; label: (lang: Language) => string }[] = [
  { value: 'all', label: (lang) => t(lang, 'allLevels') },
  { value: 'beginner', label: (lang) => t(lang, 'levelBeginner') },
  { value: 'intermediate', label: (lang) => t(lang, 'levelIntermediate') },
  { value: 'advanced', label: (lang) => t(lang, 'levelAdvanced') },
];

const LEVEL_ORDER: Record<CourseSummary['level'], number> = { beginner: 0, intermediate: 1, advanced: 2 };

const COURSE_ICONS: Record<string, React.ReactNode> = {
  foundations: <Atom size={22} />,
  'gates-circuits': <CircuitBoard size={22} />,
  algorithms: <Sparkles size={22} />,
  'entanglement-communication': <Link2 size={22} />,
  'error-hardware': <ShieldAlert size={22} />,
  'chemistry-materials': <FlaskConical size={22} />,
  'university-quantum-mechanics': <BookOpen size={22} />,
  'quantum-information-science': <Satellite size={22} />,
  'quantum-error-correction': <ShieldCheck size={22} />,
  'quantum-algorithms-research': <Microscope size={22} />,
};

export const CoursesView: React.FC<CoursesViewProps> = ({
  lang,
  user,
  catalog,
  enrollments,
  progress,
  selectedCourseId,
  onSelectCourse,
  onEnroll,
  onLessonComplete,
  onPracticeComplete,
  onRequireLogin,
  onNavigate,
  onOpenCourseBook,
}) => {
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('all');
  const [query, setQuery] = useState('');
  const [detail, setDetail] = useState<CourseDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [enrollError, setEnrollError] = useState<string | null>(null);
  const [openLessonId, setOpenLessonId] = useState<string | null>(null);
  const [testLessonId, setTestLessonId] = useState<string | null>(null);
  const [labLessonId, setLabLessonId] = useState<string | null>(null);
  const [purchaseNotice, setPurchaseNotice] = useState<string | null>(null);

  const prerequisiteCourse = (id: string) => catalog.find((course) => course.id === id);
  const missingPrerequisites = (course: CourseSummary) =>
    (course.prerequisiteCourseIds ?? []).map((id) => prerequisiteCourse(id)).filter(
      (course) => course && !enrollments.some((enrollment) => enrollment.courseId === course.id && enrollment.status === 'completed'),
    );

  const enrolledIds = new Set(enrollments.map((e) => e.courseId));
  const selectedEnrollment = enrollments.find((e) => e.courseId === selectedCourseId && e.status !== 'dropped');

  useEffect(() => {
    let cancelled = false;
    if (!selectedCourseId) {
      setDetail(null);
      setDetailError(null);
      return;
    }
    setDetailLoading(true);
    setDetailError(null);
    api.course(selectedCourseId)
      .then((data) => {
        if (cancelled) return;
        setDetail(data);
      })
      .catch(() => {
        if (!cancelled) {
          setDetail(null);
          setDetailError(t(lang, 'courseUnavailable'));
        }
      })
      .finally(() => {
        if (!cancelled) setDetailLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedCourseId, lang]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog
      .filter((course) => levelFilter === 'all' || course.level === levelFilter)
      .filter((course) => {
        if (!q) return true;
        const text = course;
        return `${text.title} ${text.description} ${text.topic}`.toLowerCase().includes(q);
      })
      .sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level] || a.title.localeCompare(b.title));
  }, [catalog, levelFilter, query, lang]);

  const allLessons = detail ? detail.modules.flatMap((m) => m.lessons) : [];
  const completedCount = allLessons.filter((lesson) => progress.completedLessons.includes(lesson.id)).length;
  const totalCount = allLessons.length;
  const detailLocked = detail ? missingPrerequisites(detail.course).length > 0 && !selectedEnrollment : false;

  useEffect(() => {
    setOpenLessonId(null);
    setTestLessonId(null);
    setLabLessonId(null);
  }, [selectedCourseId]);

  useEffect(() => {
    setTestLessonId(null);
  }, [openLessonId]);

  useEffect(() => {
    setLabLessonId(null);
  }, [openLessonId]);

  const openLesson = openLessonId ? allLessons.find((lesson) => lesson.id === openLessonId) ?? null : null;
  const openTestLesson = testLessonId ? allLessons.find((lesson) => lesson.id === testLessonId) ?? null : null;
  const openLabLesson = labLessonId ? allLessons.find((lesson) => lesson.id === labLessonId) ?? null : null;
  if (openLabLesson && detail) {
    return (
      <LabSession
        key={`lab-${openLabLesson.id}`}
        lesson={{ ...openLabLesson, labId: openLabLesson.labId ?? 'circuit' }}
        courseTitle={detail.course.title}
        courseLevel={detail.course.level}
        lang={lang}
        user={user}
        progress={progress}
        onBack={() => setLabLessonId(null)}
        onOpenTest={() => {
          setLabLessonId(null);
          setTestLessonId(openLabLesson.id);
        }}
        onPracticeComplete={onPracticeComplete}
      />
    );
  }
  if (openTestLesson && detail) {
    return (
      <LessonStudyView
        key="test-only"
        lesson={openTestLesson}
        courseTitle={detail.course.title}
        courseLevel={detail.course.level}
        lang={lang}
        user={user}
        progress={progress}
        testOnly
        onBackToTheory={() => setTestLessonId(null)}
        onBack={() => setTestLessonId(null)}
        onComplete={onLessonComplete}
        onOpenLab={() => {}}
        onSignIn={() => onNavigate('auth')}
      />
    );
  }
  if (openLesson && detail) {
    return (
      <LessonStudyView
        key={openLesson.id}
        lesson={openLesson}
        courseTitle={detail.course.title}
        courseLevel={detail.course.level}
        lang={lang}
        user={user}
        progress={progress}
        onBack={() => setOpenLessonId(null)}
        onComplete={onLessonComplete}
        onOpenLab={(lesson) => setLabLessonId(lesson.id)}
        onSignIn={() => onNavigate('auth')}
        onOpenTest={() => setTestLessonId(openLesson.id)}
      />
    );
  }

  async function handleEnrollClick(courseId: string) {
    if (!user) {
      onRequireLogin(courseId);
      return;
    }
    if (enrolledIds.has(courseId)) {
      onSelectCourse(courseId);
      return;
    }
    try {
          await onEnroll(courseId);
          setEnrollError(null);
          setPurchaseNotice(`Demo purchase complete — you're enrolled in this course.`);
          onSelectCourse(courseId);
        } catch (error) {
          setPurchaseNotice(null);
          setEnrollError(error instanceof Error && error.message ? error.message : 'Enrollment failed.');
        }
  }

  function downloadCoursePack() {
    if (!detail) return;
    const course = detail.course;
    const lines = [
      `# ${course.title}`,
      '',
      `**Level:** ${detail.course.level}`,
      `**Topic:** ${course.topic}`,
      '',
      course.description,
      '',
      '---',
      '',
    ];
    detail.modules.forEach((module, moduleIndex) => {
      lines.push(`## Module ${moduleIndex + 1}: ${module.title}`, '');
      module.lessons.forEach((lesson, lessonIndex) => {
        lines.push(`### Lesson ${lessonIndex + 1}: ${lesson.title}`, '');
        lines.push(`**Summary:** ${lesson.summary}`, '');
        lines.push(lesson.body, '');
        if (lesson.exercise) {
          lines.push(`**Exercise:** ${lesson.exercise}`, '');
        }
        lines.push('---', '');
      });
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${detail.course.slug}-course-pack.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  if (selectedCourseId) {
    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => onSelectCourse(null)}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-violet-300"
        >
          <ArrowLeft size={14} /> {t(lang, 'backToCourses')}
        </button>

        {detailLoading && <div className="sage-card p-8 text-center text-sm opacity-75">{t(lang, 'loadingCourses')}</div>}
        {detailError && <div className="sage-card p-6 text-sm text-rose-300">{detailError}</div>}

        {detail && (
          <>
            <header className="sage-card p-6 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-500/30 dark:border-violet-400/30">
                      {t(lang, `level${detail.course.level[0].toUpperCase()}${detail.course.level.slice(1)}`)}
                    </span>
                    <span className="opacity-70">{detail.course.topic}</span>
                    <span className="opacity-70">{completedCount}/{totalCount} {t(lang, 'lessons')}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-2xl sm:text-3xl font-black">{detail.course.title}</h2>
                  <SectionDetails
                    label={detail.course.title}
                    details={`${detail.course.description} This course has ${detail.modules.length} modules and ${allLessons.length} lessons. You have completed ${completedCount} of ${totalCount}.`}
                  />
                </div>
                  <p className="text-sm opacity-80 max-w-3xl leading-relaxed">{detail.course.description}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                                  <div className="text-right">
                                    <div className="text-2xl font-black leading-none">₹{priceForCourse(detail.course)}</div>
                                    <div className="mt-1 text-[9px] uppercase tracking-wider opacity-60">Demo price · one-time</div>
                                  </div>
                                  {selectedEnrollment ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1.5 text-xs font-bold text-emerald-200">
                      <CheckCircle2 size={14} /> {t(lang, 'enrolled')}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleEnrollClick(detail.course.id)}
                      disabled={detailLocked}
                      className="btn-violet inline-flex items-center gap-2 px-4 py-2.5 text-xs disabled:opacity-50"
                    >
                      <GraduationCap size={15} />
                      {detailLocked ? t(lang, 'locked') : user ? `Buy now · ₹${priceForCourse(detail.course)}` : `Sign in to buy · ₹${priceForCourse(detail.course)}`}
                    </button>
                  )}
                  <span className="text-[11px] opacity-60">{t(lang, 'xpReward')}: {detail.course.xpReward}</span>
                  <button
                    type="button"
                    onClick={downloadCoursePack}
                    className="inline-flex items-center gap-2 rounded-full border border-violet-400/40 px-3 py-1.5 text-[11px] font-bold text-violet-300 hover:bg-violet-400/10"
                  >
                    <Download size={13} /> Download pack
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenCourseBook(detail.course.id)}
                    className="inline-flex items-center gap-2 rounded-full border border-sky-400/40 px-3 py-1.5 text-[11px] font-bold text-sky-200 hover:bg-sky-400/10"
                  >
                    <BookOpen size={13} /> Course book
                  </button>
                </div>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-[#A855F7] transition-all"
                  style={{ width: `${totalCount ? (completedCount / totalCount) * 100 : 0}%` }}
                />
              </div>
              {enrollError && (
                              <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                                {enrollError}
                              </div>
                            )}
                            {purchaseNotice && (
                              <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                                {purchaseNotice}
                              </div>
                            )}
            </header>

            <div className="grid lg:grid-cols-[320px_1fr] gap-5 items-start">
              <aside className="sage-card p-4 space-y-4 lg:sticky lg:top-20 max-h-[calc(100vh-7rem)] overflow-y-auto">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-black mb-2">{t(lang, 'courseContents')}</h3>
                  <SectionDetails
                    label="Course contents"
                    details="Every module and lesson in this course is listed here. Open a lesson to study it or take its practice quiz."
                  />
                </div>
                  {detail.modules.map((module) => (
                    <div key={module.id} className="mb-4">
                      <div className="text-[11px] font-bold uppercase tracking-wider opacity-60 mb-1.5">
                        {module.title} ({module.lessonCount})
                      </div>
                      <div className="space-y-1">
                        {module.lessons.map((lesson) => {
                          const done = progress.completedLessons.includes(lesson.id);
                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() => setOpenLessonId(lesson.id)}
                              className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition flex items-start gap-2 hover:bg-white/5 border border-transparent"
                            >
                              {done ? <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-400" /> : <PlayCircle size={14} className="mt-0.5 shrink-0 opacity-60" />}
                              <span className="min-w-0">
                                <span className="block leading-snug">{lesson.title}</span>
                                <span className="block opacity-60 text-[11px]">{lesson.xp} XP</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
                {!selectedEnrollment && (
                  <div className="rounded-2xl border border-violet-400/30 bg-violet-500/10 p-3 text-xs">
                    <strong className="text-violet-300">{t(lang, 'enrollToTrack')}</strong>
                    <p className="mt-1 opacity-80">{t(lang, 'enrollToTrackHint')}</p>
                    <button
                                          type="button"
                                          onClick={() => handleEnrollClick(detail.course.id)}
                                          disabled={detailLocked}
                                          className="mt-2 w-full rounded-full bg-violet-400 px-3 py-2 text-[11px] font-black text-[#06040C] disabled:opacity-50"
                                        >
                                          {detailLocked ? t(lang, 'locked') : user ? `Buy now · ₹${priceForCourse(detail.course)}` : `Sign in to buy · ₹${priceForCourse(detail.course)}`}
                                        </button>
                  </div>
                )}
              </aside>

              <section className="sage-card p-5 sm:p-6 space-y-4 min-w-0">
                <div className="rounded-2xl border border-violet-400/30 bg-violet-500/10 p-4">
                  <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-violet-700 dark:text-violet-300 mb-1.5">
                    <BookOpen size={14} /> {t(lang, 'studyMode')}
                  </div>
                  <p className="text-sm leading-6">{t(lang, 'studyModeHint')}</p>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => allLessons[0] && setOpenLessonId(allLessons[0].id)}
                    disabled={!allLessons[0]}
                    className="rounded-2xl border border-violet-400/40 bg-violet-400/10 p-4 text-left hover:bg-violet-400/20 transition disabled:opacity-50"
                  >
                    <div className="text-[11px] font-black uppercase tracking-wider text-violet-700 dark:text-violet-300 mb-1">{t(lang, 'startLearning')}</div>
                    <div className="text-sm font-black">{allLessons[0] ? allLessons[0].title : t(lang, 'noCourses')}</div>
                    <div className="mt-1 text-[11px] opacity-70">{t(lang, 'studyModeHintShort')}</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('challenges')}
                    className="rounded-2xl border border-sky-400/40 bg-sky-500/10 p-4 text-left hover:bg-sky-500/20 transition"
                  >
                    <div className="text-[11px] font-black uppercase tracking-wider text-sky-700 dark:text-sky-200 mb-1">{t(lang, 'quizzes')}</div>
                    <div className="text-sm font-black">{t(lang, 'quizPractice')}</div>
                    <div className="mt-1 text-[11px] opacity-70">{t(lang, 'quizPracticeHint')}</div>
                  </button>
                </div>

                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-black">{t(lang, 'courseContents')}</h3>
                  <SectionDetails
                    label="Course contents"
                    details="Every module and lesson in this course is listed here. Open a lesson to study it or take its practice quiz."
                  />
                </div>
                  {detail.modules.map((module) => (
                    <div key={module.id} className="rounded-2xl border border-white/10 overflow-hidden">
                      <div className="bg-white/5 px-4 py-2.5 text-xs font-bold">
                        {module.title} <span className="opacity-60">({module.lessonCount})</span>
                      </div>
                      <div className="divide-y divide-white/5">
                        {module.lessons.map((lesson) => {
                          const done = progress.completedLessons.includes(lesson.id);
                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() => setOpenLessonId(lesson.id)}
                              className="w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-white/5 transition"
                            >
                              {done ? <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-400" /> : <PlayCircle size={15} className="mt-0.5 shrink-0 opacity-60" />}
                              <span className="min-w-0 flex-1">
                                <span className="block text-xs font-bold leading-snug">{lesson.title}</span>
                                <span className="mt-0.5 block text-[11px] opacity-60">{lesson.xp} XP</span>
                              </span>
                              <span className="text-[10px] uppercase tracking-wider opacity-40 shrink-0">
                                {done ? t(lang, 'completed') : t(lang, 'open')}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {!selectedEnrollment && user && (
                  <div className="rounded-2xl border border-violet-400/30 bg-violet-500/10 p-4 text-xs">
                    <strong className="text-violet-300">{t(lang, 'enrollToTrack')}</strong>
                    <p className="mt-1 opacity-80">{t(lang, 'enrollToTrackHint')}</p>
                    <button
                      type="button"
                      onClick={() => handleEnrollClick(detail.course.id)}
                      disabled={detailLocked}
                      className="mt-2 rounded-full bg-violet-400 px-4 py-2 text-[11px] font-black text-[#06040C] disabled:opacity-50"
                    >
                      {detailLocked ? t(lang, 'locked') : t(lang, 'enroll')}
                    </button>
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <header className="sage-card p-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 dark:border-violet-400/30 text-violet-700 dark:text-violet-300 text-xs font-bold">
              <Trophy size={13} /> {t(lang, 'coursesTitle')}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl sm:text-3xl font-black mt-3">{t(lang, 'coursesTitle')}</h2>
              <SectionDetails
                label="Course catalog"
                details="Browse all quantum courses by level, enroll, and open a course to see its modules and lessons. Prerequisites are shown before you start."
              />
            </div>
            <p className="text-sm opacity-80 mt-1 max-w-2xl">{t(lang, 'coursesSubtitle')}</p>
          </div>
          <div className="text-right text-xs opacity-70">
            <div>{t(lang, 'enrolledCourses')}: {enrollments.filter((e) => e.status !== 'dropped').length}</div>
          </div>
        </div>
        <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {LEVELS.map((level) => (
              <button
                key={level.value}
                type="button"
                onClick={() => setLevelFilter(level.value)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                  levelFilter === level.value
                    ? 'bg-violet-400 border-violet-300 text-[#06040C]'
                    : 'border-slate-200 bg-white/70 text-slate-600 hover:border-violet-400/60 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
                }`}
              >
                {level.label(lang)}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(lang, 'searchCourses')}
            className="w-full md:w-72 px-4 py-2 rounded-full bg-white/70 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-violet-400/70"
            aria-label={t(lang, 'searchCourses')}
          />
        </div>
      </header>

      {filtered.length === 0 ? (
        <div className="sage-card p-10 text-center text-sm opacity-70">{t(lang, 'noCourses')}</div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((course) => {
                      const enrolled = enrolledIds.has(course.id);
                      const lockedPrereqs = missingPrerequisites(course);
                      const locked = lockedPrereqs.length > 0 && !enrolled;
                      const price = priceForCourse(course);
                      const details = course;
            return (
              <article key={course.id} className="sage-card p-5 flex flex-col gap-3 hover:border-[#1F5A4A]/25 transition">
                <div className="flex items-start justify-between gap-3">
                  <span className="w-12 h-12 rounded-2xl grid place-items-center text-[#1E2A26] dark:text-slate-100 tint-sky">
                    {COURSE_ICONS[course.id] ?? <Atom size={22} />}
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold border border-slate-200 bg-slate-100 text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                    {t(lang, `level${course.level[0].toUpperCase()}${course.level.slice(1)}`)}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-2">
                                  <h3 className="text-lg font-black leading-snug">{details.title}</h3>
                                  <SectionDetails
                                    label={details.title}
                                    details={`${details.topic}. ${details.description} This course has ${course.totalLessons} lessons and ${course.xpReward} XP.`}
                                  />
                                </div>
                                <p className="text-xs opacity-70">{details.topic}</p>
                {lockedPrereqs.length > 0 && (
                  <div className="rounded-xl border border-violet-400/30 bg-violet-500/10 px-3 py-2 text-[11px] leading-5 text-violet-800 dark:text-violet-300">
                    <span className="inline-flex items-center gap-1 font-black"><Lock size={12} /> {t(lang, 'prerequisitesRequired')}</span>
                    <span className="block opacity-80">{lockedPrereqs.map((item) => item?.title).join(' · ')}</span>
                  </div>
                )}
                <p className="text-xs leading-5 opacity-80 flex-1">{details.description}</p>
                <div className="flex flex-wrap items-center gap-2 text-[11px] opacity-70">
                                  <span>{course.totalLessons} {t(lang, 'lessons')}</span>
                                  <span>•</span>
                                  <span>{course.xpReward} XP</span>
                                  <span className="ml-auto font-black text-violet-700 dark:text-violet-300">₹{price}</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleEnrollClick(course.id)}
                                  disabled={locked}
                                  title={locked ? `Complete ${lockedPrereqs.map((item) => item?.title).join(' and ')} first` : undefined}
                                  className={`mt-auto inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-black transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                    enrolled
                                      ? 'bg-violet-400 text-[#06040C] hover:bg-violet-300'
                                      : 'border border-violet-500/40 dark:border-violet-400/40 text-violet-700 dark:text-violet-300 hover:bg-violet-400/10'
                                  }`}
                                >
                                  {locked ? <><Lock size={15} /> {t(lang, 'locked')}</> : enrolled ? <><PlayCircle size={15} /> {t(lang, 'openCourse')}</> : <><GraduationCap size={15} /> {user ? `Buy now · ₹${price}` : `Sign in to buy · ₹${price}`}</>}
                                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};