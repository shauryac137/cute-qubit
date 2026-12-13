import React, { useCallback, useEffect, useState } from 'react';
import {
  Archive,
  BarChart3,
  BookOpen,
  Edit3,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import {
  api,
  type AdminCourse,
  type AdminEnrollment,
  type AdminUser,
  type AuditEvent,
  type CourseDetail,
  type Lesson,
} from '../lib/api';
import type { Language } from '../data/i18n';
import { t } from '../data/i18n';
import { SectionDetails } from './SectionDetails';

type AdminTab = 'overview' | 'users' | 'courses' | 'enrollments' | 'audit' | 'site';

interface Stats {
  users: number;
  activeUsers: number;
  enrollments: number;
  completions: number;
  streakDistribution: Record<string, number>;
  today: string;
  recentSignups: { name: string; email: string; created_at: string }[];
}

const emptyCourse: {
  title: string;
  description: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  topic: string;
  icon: string;
  xpReward: number;
  published: boolean;
  prerequisiteCourseIds: string[];
} = {
  title: '',
  description: '',
  level: 'beginner',
  topic: 'General',
  icon: '🧠',
  xpReward: 100,
  published: true,
  prerequisiteCourseIds: [],
};

const emptyLesson = {
  moduleId: '',
  title: '',
  summary: '',
  body: '',
  exercise: '',
  labId: '',
  xp: 20,
  published: true,
};

interface AdminViewProps {
  lang: Language;
  onBack: () => void;
}

export const AdminView: React.FC<AdminViewProps> = ({ lang, onBack }) => {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [enrollments, setEnrollments] = useState<AdminEnrollment[]>([]);
  const [audit, setAudit] = useState<AuditEvent[]>([]);
  const [site, setSite] = useState({ announcement: '', updatedAt: '' });
  const [detail, setDetail] = useState<CourseDetail | null>(null);
  const [detailCourseId, setDetailCourseId] = useState<string | null>(null);
  const [courseForm, setCourseForm] = useState(emptyCourse);
  const [lessonForm, setLessonForm] = useState(emptyLesson);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsData, usersData, coursesData, enrollmentsData, auditData, siteData] = await Promise.all([
        api.adminStats(),
        api.adminUsers(),
        api.adminCourses(),
        api.adminEnrollments(),
        api.adminAudit(),
        api.adminSite(),
      ]);
      setStats(statsData);
      setUsers(usersData.users);
      setCourses(coursesData.courses);
      setEnrollments(enrollmentsData.enrollments);
      setAudit(auditData.events);
      setSite({ announcement: siteData.announcement, updatedAt: siteData.updatedAt ?? '' });
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'adminLoadError'));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function run(action: () => Promise<unknown>, success: string) {
    setBusy(true);
    setNotice(null);
    setError(null);
    try {
      await action();
      setNotice(success);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'adminActionError'));
    } finally {
      setBusy(false);
    }
  }

  async function openCourse(id: string) {
    setDetailCourseId(id);
    setDetail(null);
    try {
      const data = await api.adminCourse(id);
      setDetail(data);
      setCourseForm({
        title: data.course.title,
        description: data.course.description,
        level: data.course.level,
        topic: data.course.topic,
        icon: data.course.icon,
        xpReward: data.course.xpReward,
        published: data.course.published,
        prerequisiteCourseIds: data.course.prerequisiteCourseIds ?? [],
      });
      setLessonForm((prev) => ({ ...prev, moduleId: data.modules[0]?.id ?? '' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'adminActionError'));
    }
  }

  async function saveCourse() {
    if (!detailCourseId) return;
    await run(
      () => api.adminUpdateCourse(detailCourseId, {
        title: courseForm.title,
        description: courseForm.description,
        level: courseForm.level,
        topic: courseForm.topic,
        icon: courseForm.icon,
        xpReward: courseForm.xpReward,
        published: courseForm.published,
        prerequisiteCourseIds: courseForm.prerequisiteCourseIds,
      }),
      t(lang, 'courseUpdated'),
    );
    const data = await api.adminCourse(detailCourseId);
    setDetail(data);
    setCourses(await api.adminCourses().then((res) => res.courses));
  }

  async function createCourse() {
    if (courseForm.title.trim().length < 3) {
      setError(t(lang, 'courseTitleRequired'));
      return;
    }
    await run(
      () => api.adminCreateCourse({
        title: courseForm.title,
        description: courseForm.description,
        level: courseForm.level,
        topic: courseForm.topic,
        icon: courseForm.icon,
        xpReward: courseForm.xpReward,
        published: courseForm.published,
        prerequisiteCourseIds: courseForm.prerequisiteCourseIds,
      }),
      t(lang, 'courseCreated'),
    );
    setCourseForm(emptyCourse);
  }

  async function saveLesson() {
    if (!detailCourseId || !lessonForm.moduleId) {
      setError(t(lang, 'chooseModule'));
      return;
    }
    if (lessonForm.title.trim().length < 3) {
      setError(t(lang, 'lessonTitleRequired'));
      return;
    }
    await run(
      () => api.adminCreateLesson({
        courseId: detailCourseId,
        moduleId: lessonForm.moduleId,
        title: lessonForm.title,
        summary: lessonForm.summary,
        body: lessonForm.body,
        exercise: lessonForm.exercise,
        labId: lessonForm.labId || null,
        xp: lessonForm.xp,
        published: lessonForm.published,
      }),
      t(lang, 'lessonCreated'),
    );
    setLessonForm((prev) => ({
      ...prev,
      title: '', summary: '', body: '', exercise: '',
      labId: '',
    }));
    const data = await api.adminCourse(detailCourseId);
    setDetail(data);
    setCourses(await api.adminCourses().then((res) => res.courses));
  }

  async function deleteCourse(id: string) {
    if (!window.confirm(t(lang, 'confirmDeleteCourse'))) return;
    await run(() => api.adminDeleteCourse(id), t(lang, 'courseDeleted'));
    if (detailCourseId === id) {
      setDetail(null);
      setDetailCourseId(null);
    }
  }

  async function deleteLesson(id: string) {
    if (!window.confirm(t(lang, 'confirmDeleteLesson'))) return;
    await run(() => api.adminDeleteLesson(id), t(lang, 'lessonDeleted'));
    if (detail) {
      setDetail(await api.adminCourse(detailCourseId!));
    }
  }

  async function toggleLessonArchive(lesson: Lesson, archived: boolean) {
    if (archived && !window.confirm(t(lang, 'archiveLessonConfirm'))) return;
    await run(
      () => api.adminUpdateLesson(lesson.id, { archived }),
      archived ? t(lang, 'lessonArchived') : t(lang, 'lessonRestored'),
    );
    if (detail) {
      setDetail(await api.adminCourse(detailCourseId!));
    }
    setCourses(await api.adminCourses().then((res) => res.courses));
  }

  async function toggleCourseArchive(id: string, archived: boolean) {
    if (archived && !window.confirm(t(lang, 'archiveCourseConfirm'))) return;
    await run(
      () => api.adminUpdateCourse(id, { archived }),
      archived ? t(lang, 'courseArchived') : t(lang, 'courseRestored'),
    );
    if (detailCourseId === id) {
      setDetail(await api.adminCourse(id));
    }
    setCourses(await api.adminCourses().then((res) => res.courses));
  }

  async function updateUser(user: AdminUser, patch: { role?: 'learner' | 'admin'; isActive?: boolean; name?: string }) {
    await run(
      () => api.adminUpdateUser(user.id, patch),
      t(lang, 'userUpdated'),
    );
  }

  async function renameUser(user: AdminUser) {
    const next = window.prompt(t(lang, 'renamePrompt'), user.name);
    if (next && next.trim() && next.trim() !== user.name) {
      await updateUser(user, { name: next.trim() });
    }
  }

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: t(lang, 'overview'), icon: <BarChart3 size={15} /> },
    { id: 'users', label: t(lang, 'users'), icon: <Users size={15} /> },
    { id: 'courses', label: t(lang, 'courses'), icon: <BookOpen size={15} /> },
    { id: 'enrollments', label: t(lang, 'enrollments'), icon: <ShieldCheck size={15} /> },
    { id: 'audit', label: t(lang, 'audit'), icon: <Edit3 size={15} /> },
    { id: 'site', label: t(lang, 'site'), icon: <Save size={15} /> },
  ];

  return (
    <div className="space-y-5">
      <header className="sage-card p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-400/30 text-violet-300 text-xs font-bold">
            <ShieldCheck size={13} /> {t(lang, 'adminTitle')}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-2xl font-black mt-2">{t(lang, 'adminSubtitle')}</h2>
            <SectionDetails
              label="Admin overview"
              details="Monitor users, enrollments, completions, streaks, recent signups, audit events, and site settings. Use the tabs to switch between admin sections."
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-bold disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> {t(lang, 'refresh')}
          </button>
          <button
            type="button"
            onClick={onBack}
            className="rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-bold"
          >
            {t(lang, 'backHome')}
          </button>
        </div>
      </header>

      {notice && <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-200">{notice}</div>}
      {error && <div role="alert" className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-200">{error}</div>}

      <div className="flex flex-wrap gap-1.5">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold border transition ${
              tab === item.id
                ? 'bg-violet-400 border-violet-300 text-[#06040C]'
                : 'border-white/10 bg-white/5 text-slate-300 hover:border-violet-400/40'
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="sage-card p-10 text-center text-sm opacity-70">{t(lang, 'loadingCourses')}</div>
      ) : (
        <>
          {tab === 'overview' && stats && (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  [t(lang, 'totalUsers'), stats.users],
                  [t(lang, 'activeUsers'), stats.activeUsers],
                  [t(lang, 'totalEnrollments'), stats.enrollments],
                  [t(lang, 'completions'), stats.completions],
                ].map(([label, value]) => (
                  <div key={String(label)} className="sage-card p-5">
                    <div className="text-xs opacity-70">{label}</div>
                    <div className="text-3xl font-black mt-1">{value}</div>
                  </div>
                ))}
              </div>
              <div className="grid lg:grid-cols-2 gap-4">
                <div className="sage-card p-5">
                  <h3 className="text-sm font-black mb-3">{t(lang, 'streakDistribution')}</h3>
                  <div className="space-y-2">
                    {['0', '1-3', '4-7', '8+'].map((key) => {
                      const count = stats.streakDistribution[key] ?? 0;
                      const max = Math.max(1, ...Object.values(stats.streakDistribution));
                      return (
                        <div key={key} className="flex items-center gap-3 text-xs">
                          <span className="w-8 opacity-70">{key}</span>
                          <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                            <div className="h-full bg-violet-400" style={{ width: `${(count / max) * 100}%` }} />
                          </div>
                          <span className="w-6 text-right">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="sage-card p-5">
                  <h3 className="text-sm font-black mb-3">{t(lang, 'recentSignups')}</h3>
                  <div className="space-y-2">
                    {stats.recentSignups.length === 0 && <p className="text-xs opacity-60">{t(lang, 'noUsers')}</p>}
                    {stats.recentSignups.map((user) => (
                      <div key={user.email} className="flex items-center justify-between gap-3 text-xs">
                        <span className="min-w-0">
                          <span className="block font-semibold truncate">{user.name}</span>
                          <span className="block opacity-60 truncate">{user.email}</span>
                        </span>
                        <span className="opacity-60 shrink-0">{new Date(user.created_at).toLocaleDateString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="sage-card overflow-x-auto">
              <table className="w-full min-w-[860px] text-xs">
                <thead className="text-left opacity-70">
                  <tr className="border-b border-white/10">
                    <th className="p-3">{t(lang, 'nameCol')}</th>
                    <th className="p-3">{t(lang, 'emailCol')}</th>
                    <th className="p-3">{t(lang, 'roleCol')}</th>
                    <th className="p-3">{t(lang, 'statusCol')}</th>
                    <th className="p-3">{t(lang, 'xpCol')}</th>
                    <th className="p-3">{t(lang, 'lessonsCol')}</th>
                    <th className="p-3">{t(lang, 'actionsCol')}</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-white/5 align-top">
                      <td className="p-3 font-semibold">{user.name}</td>
                      <td className="p-3 opacity-80">{user.email}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${user.role === 'admin' ? 'bg-violet-400/20 text-violet-300' : 'bg-white/5'}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${user.isActive ? 'text-emerald-300' : 'text-rose-300'}`}>
                          {user.isActive ? t(lang, 'active') : t(lang, 'inactive')}
                        </span>
                      </td>
                      <td className="p-3">{user.xp}</td>
                      <td className="p-3">{user.completedLessons}</td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => updateUser(user, { role: user.role === 'admin' ? 'learner' : 'admin' })}
                            className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1.5 text-[10px] font-bold disabled:opacity-50"
                          >
                            {user.role === 'admin' ? t(lang, 'demote') : t(lang, 'promote')}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => updateUser(user, { isActive: !user.isActive })}
                            className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1.5 text-[10px] font-bold disabled:opacity-50"
                          >
                            {user.isActive ? t(lang, 'deactivate') : t(lang, 'activate')}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void renameUser(user)}
                            className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1.5 text-[10px] font-bold disabled:opacity-50"
                          >
                            {t(lang, 'rename')}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              if (window.confirm(t(lang, 'confirmResetUser'))) void run(() => api.adminResetUserProgress(user.id), t(lang, 'progressReset'));
                            }}
                            className="rounded-full border border-rose-400/30 bg-rose-500/10 px-2.5 py-1.5 text-[10px] font-bold text-rose-200 disabled:opacity-50"
                          >
                            {t(lang, 'resetProgress')}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr><td colSpan={7} className="p-8 text-center opacity-60">{t(lang, 'noUsers')}</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'courses' && (
            <div className="space-y-4">
              {detail && detailCourseId && (
                <div className="sage-card p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-black">{t(lang, 'editCourse')}</h3>
                      <p className="text-xs opacity-60">
                        {detail.course.title}
                        {detail.course.archived && <span className="ml-2 rounded-full bg-rose-400/10 px-2 py-0.5 text-[10px] font-bold text-rose-200">{t(lang, 'archived')}</span>}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setDetail(null); setDetailCourseId(null); }}
                      className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-bold"
                    >
                      {t(lang, 'cancel')}
                    </button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-3">
                    <label className="space-y-1 text-xs font-bold">
                      {t(lang, 'courseTitleLabel')}
                      <input value={courseForm.title} onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs" />
                    </label>
                    <label className="space-y-1 text-xs font-bold">
                      {t(lang, 'levelLabel')}
                      <select value={courseForm.level} onChange={(e) => setCourseForm({ ...courseForm, level: e.target.value as 'beginner' | 'intermediate' | 'advanced' })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs">
                        <option value="beginner">{t(lang, 'levelBeginner')}</option>
                        <option value="intermediate">{t(lang, 'levelIntermediate')}</option>
                        <option value="advanced">{t(lang, 'levelAdvanced')}</option>
                      </select>
                    </label>
                    <label className="space-y-1 text-xs font-bold md:col-span-2">
                      {t(lang, 'prerequisiteCourses')}
                      <select
                        multiple
                        value={courseForm.prerequisiteCourseIds}
                        onChange={(e) => setCourseForm({ ...courseForm, prerequisiteCourseIds: Array.from(e.target.selectedOptions, (option) => option.value) })}
                        className="w-full min-h-[76px] px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs"
                      >
                        {courses.filter((item) => item.id !== detailCourseId).map((item) => (
                          <option key={item.id} value={item.id} className="bg-[#101713] text-white">{item.title}</option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-1 text-xs font-bold">
                      {t(lang, 'topicLabel')}
                      <input value={courseForm.topic} onChange={(e) => setCourseForm({ ...courseForm, topic: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs" />
                    </label>
                    <label className="space-y-1 text-xs font-bold">
                      {t(lang, 'iconLabel')}
                      <input value={courseForm.icon} onChange={(e) => setCourseForm({ ...courseForm, icon: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs" />
                    </label>
                    <label className="space-y-1 text-xs font-bold md:col-span-2">
                      {t(lang, 'descriptionLabel')}
                      <textarea value={courseForm.description} onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })} rows={3} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs" />
                    </label>
                    <label className="space-y-1 text-xs font-bold">
                      {t(lang, 'xpLabel')}
                      <input type="number" min={0} value={courseForm.xpReward} onChange={(e) => setCourseForm({ ...courseForm, xpReward: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs" />
                    </label>
                    <label className="flex items-center gap-2 pt-6 text-xs font-bold">
                      <input type="checkbox" checked={courseForm.published} onChange={(e) => setCourseForm({ ...courseForm, published: e.target.checked })} />
                      {t(lang, 'publishedLabel')}
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" disabled={busy} onClick={() => void saveCourse()} className="btn-violet inline-flex items-center gap-2 px-4 py-2 text-xs">
                      <Save size={14} /> {t(lang, 'save')}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void toggleCourseArchive(detailCourseId, !detail.course.archived)}
                      className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold disabled:opacity-50"
                    >
                      {detail.course.archived ? <><RotateCcw size={14} /> {t(lang, 'restoreCourse')}</> : <><Archive size={14} /> {t(lang, 'archiveCourse')}</>}
                    </button>
                    <button type="button" disabled={busy} onClick={() => void deleteCourse(detailCourseId)} className="inline-flex items-center gap-2 rounded-full border border-rose-400/40 px-4 py-2 text-xs font-bold text-rose-200">
                      <Trash2 size={14} /> {t(lang, 'deleteCourse')}
                    </button>
                  </div>

                  <div className="border-t border-white/10 pt-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-black">{t(lang, 'addLesson')}</h4>
                    </div>
                    <div className="grid md:grid-cols-2 gap-3">
                      <label className="space-y-1 text-xs font-bold">
                        {t(lang, 'moduleSelect')}
                        <select value={lessonForm.moduleId} onChange={(e) => setLessonForm({ ...lessonForm, moduleId: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs">
                          <option value="">{t(lang, 'chooseModule')}</option>
                          {detail.modules.map((module) => (
                            <option key={module.id} value={module.id}>{module.title}</option>
                          ))}
                        </select>
                      </label>
                      <label className="space-y-1 text-xs font-bold">
                        {t(lang, 'lessonTitleLabel')}
                        <input value={lessonForm.title} onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs" />
                      </label>
                      <label className="space-y-1 text-xs font-bold md:col-span-2">
                        {t(lang, 'lessonBodyLabel')}
                        <textarea value={lessonForm.body} onChange={(e) => setLessonForm({ ...lessonForm, body: e.target.value })} rows={4} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs" />
                      </label>
                      <label className="space-y-1 text-xs font-bold">
                        {t(lang, 'lessonExerciseLabel')}
                        <input value={lessonForm.exercise} onChange={(e) => setLessonForm({ ...lessonForm, exercise: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs" />
                      </label>
                      <label className="space-y-1 text-xs font-bold">
                        {t(lang, 'lessonLabLabel')}
                        <input value={lessonForm.labId} placeholder="circuit" onChange={(e) => setLessonForm({ ...lessonForm, labId: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs" />
                      </label>
                      <label className="space-y-1 text-xs font-bold">
                        {t(lang, 'xpLabel')}
                        <input type="number" min={0} value={lessonForm.xp} onChange={(e) => setLessonForm({ ...lessonForm, xp: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs" />
                      </label>
                      <label className="flex items-center gap-2 pt-6 text-xs font-bold">
                        <input type="checkbox" checked={lessonForm.published} onChange={(e) => setLessonForm({ ...lessonForm, published: e.target.checked })} />
                        {t(lang, 'publishedLabel')}
                      </label>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" disabled={busy} onClick={() => void saveLesson()} className="btn-violet inline-flex items-center gap-2 px-4 py-2 text-xs">
                        <Plus size={14} /> {t(lang, 'addLesson')}
                      </button>
                    </div>
                    <div className="space-y-2">
                      {detail.modules.flatMap((module) => module.lessons).map((lesson) => (
                        <div key={lesson.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs">
                          <span>
                            <strong className="font-semibold">{lesson.title}</strong>
                            {lesson.archived && <span className="ml-2 rounded-full bg-rose-400/10 px-1.5 py-0.5 text-[10px] font-bold text-rose-200">{t(lang, 'archived')}</span>}
                            <span className="opacity-60 ml-2">{lesson.xp} XP • {lesson.published ? t(lang, 'published') : t(lang, 'draft')}</span>
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void toggleLessonArchive(lesson, !lesson.archived)}
                              className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-bold disabled:opacity-50"
                            >
                              {lesson.archived ? <span className="inline-flex items-center gap-1"><RotateCcw size={11} /> {t(lang, 'restoreLesson')}</span> : <span className="inline-flex items-center gap-1"><Archive size={11} /> {t(lang, 'archiveLesson')}</span>}
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void deleteLesson(lesson.id)}
                              className="rounded-full border border-rose-400/30 px-2.5 py-1 text-[10px] font-bold text-rose-200"
                            >
                              {t(lang, 'deleteLesson')}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="sage-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-black">{t(lang, 'courses')}</h3>
                    <p className="text-xs opacity-60">{t(lang, 'adminCoursesHint')}</p>
                  </div>
                  <button type="button" onClick={() => setCourseForm(emptyCourse)} className="inline-flex items-center gap-2 rounded-full border border-violet-400/40 px-3.5 py-2 text-xs font-bold text-violet-300">
                    <Plus size={14} /> {t(lang, 'addCourse')}
                  </button>
                </div>
                <div className="grid md:grid-cols-2 gap-3">
                  {courses.map((course) => (
                    <div key={course.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-lg font-black">{course.title}</div>
                          <div className="text-[11px] opacity-70">{course.level} • {course.lessonCount} {t(lang, 'lessons')} • {course.enrollmentCount} enrollments</div>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${course.published ? 'bg-emerald-500/15 text-emerald-200' : 'bg-white/5'}`}>
                          {course.published ? t(lang, 'published') : t(lang, 'draft')}
                        </span>
                        {course.archived && <span className="px-2 py-1 rounded-full text-[10px] font-bold bg-rose-400/10 text-rose-200">{t(lang, 'archived')}</span>}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => void openCourse(course.id)} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-bold">
                          <Edit3 size={13} /> {t(lang, 'editCourse')}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void run(() => api.adminUpdateCourse(course.id, { published: !course.published }), t(lang, 'courseUpdated'))}
                          className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-bold disabled:opacity-50"
                        >
                          {course.published ? t(lang, 'unpublish') : t(lang, 'publish')}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void toggleCourseArchive(course.id, !course.archived)}
                          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-bold disabled:opacity-50"
                        >
                          {course.archived ? <><RotateCcw size={13} /> {t(lang, 'restoreCourse')}</> : <><Archive size={13} /> {t(lang, 'archiveCourse')}</>}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void deleteCourse(course.id)}
                          className="inline-flex items-center gap-2 rounded-full border border-rose-400/30 px-3 py-2 text-xs font-bold text-rose-200 disabled:opacity-50"
                        >
                          <Trash2 size={13} /> {t(lang, 'deleteCourse')}
                        </button>
                      </div>
                    </div>
                  ))}
                  {courses.length === 0 && <p className="text-xs opacity-60">{t(lang, 'noCourses')}</p>}
                </div>
              </div>

              <div className="sage-card p-5 space-y-3">
                <h3 className="text-lg font-black">{t(lang, 'addCourse')}</h3>
                <div className="grid md:grid-cols-2 gap-3">
                  <label className="space-y-1 text-xs font-bold">
                    {t(lang, 'courseTitleLabel')}
                    <input value={courseForm.title} onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs" />
                  </label>
                  <label className="space-y-1 text-xs font-bold">
                    {t(lang, 'levelLabel')}
                    <select value={courseForm.level} onChange={(e) => setCourseForm({ ...courseForm, level: e.target.value as 'beginner' | 'intermediate' | 'advanced' })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs">
                      <option value="beginner">{t(lang, 'levelBeginner')}</option>
                      <option value="intermediate">{t(lang, 'levelIntermediate')}</option>
                      <option value="advanced">{t(lang, 'levelAdvanced')}</option>
                    </select>
                  </label>
                  <label className="space-y-1 text-xs font-bold">
                    {t(lang, 'topicLabel')}
                    <input value={courseForm.topic} onChange={(e) => setCourseForm({ ...courseForm, topic: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs" />
                  </label>
                  <label className="space-y-1 text-xs font-bold">
                    {t(lang, 'xpLabel')}
                    <input type="number" min={0} value={courseForm.xpReward} onChange={(e) => setCourseForm({ ...courseForm, xpReward: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs" />
                  </label>
                  <label className="space-y-1 text-xs font-bold md:col-span-2">
                    {t(lang, 'descriptionLabel')}
                    <textarea value={courseForm.description} onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })} rows={3} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs" />
                  </label>
                </div>
                <button type="button" disabled={busy} onClick={() => void createCourse()} className="btn-violet inline-flex items-center gap-2 px-4 py-2 text-xs">
                  <Plus size={14} /> {t(lang, 'createCourse')}
                </button>
              </div>
            </div>
          )}

          {tab === 'enrollments' && (
            <div className="sage-card overflow-x-auto">
              <table className="w-full min-w-[760px] text-xs">
                <thead className="text-left opacity-70">
                  <tr className="border-b border-white/10">
                    <th className="p-3">{t(lang, 'userCol')}</th>
                    <th className="p-3">{t(lang, 'courseCol')}</th>
                    <th className="p-3">{t(lang, 'statusCol')}</th>
                    <th className="p-3">{t(lang, 'enrolledAt')}</th>
                  </tr>
                </thead>
                <tbody>
                  {enrollments.map((row) => (
                    <tr key={row.id} className="border-b border-white/5">
                      <td className="p-3"><div className="font-semibold">{row.user_name}</div><div className="opacity-60">{row.user_email}</div></td>
                      <td className="p-3">{row.course_title} <span className="opacity-60">({row.course_level})</span></td>
                      <td className="p-3">{row.status}</td>
                      <td className="p-3 opacity-70">{new Date(row.enrolled_at).toLocaleString()}</td>
                    </tr>
                  ))}
                  {enrollments.length === 0 && <tr><td colSpan={4} className="p-8 text-center opacity-60">{t(lang, 'noEnrollments')}</td></tr>}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'audit' && (
            <div className="sage-card overflow-x-auto">
              <table className="w-full min-w-[760px] text-xs">
                <thead className="text-left opacity-70">
                  <tr className="border-b border-white/10">
                    <th className="p-3">{t(lang, 'timeCol')}</th>
                    <th className="p-3">{t(lang, 'actionCol')}</th>
                    <th className="p-3">{t(lang, 'targetCol')}</th>
                    <th className="p-3">{t(lang, 'adminCol')}</th>
                  </tr>
                </thead>
                <tbody>
                  {audit.map((event) => (
                    <tr key={event.id} className="border-b border-white/5 align-top">
                      <td className="p-3 opacity-70 whitespace-nowrap">{new Date(event.created_at).toLocaleString()}</td>
                      <td className="p-3 font-semibold">{event.action}</td>
                      <td className="p-3 opacity-80">{event.target_type}: {event.target_id}<div className="opacity-50">{event.details}</div></td>
                      <td className="p-3">{event.admin_name}</td>
                    </tr>
                  ))}
                  {audit.length === 0 && <tr><td colSpan={4} className="p-8 text-center opacity-60">{t(lang, 'noAudit')}</td></tr>}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'site' && (
            <div className="sage-card p-5 max-w-3xl space-y-3">
              <div>
                <h3 className="text-lg font-black">{t(lang, 'siteSettings')}</h3>
                <p className="text-xs opacity-70">{t(lang, 'announcementHint')}</p>
              </div>
              <label className="block space-y-1 text-xs font-bold">
                {t(lang, 'announcementLabel')}
                <textarea value={site.announcement} onChange={(e) => setSite({ ...site, announcement: e.target.value })} rows={4} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs" />
              </label>
              <div className="flex items-center gap-3">
                <button type="button" disabled={busy} onClick={() => void run(() => api.updateSite(site.announcement), t(lang, 'siteUpdated'))} className="btn-violet inline-flex items-center gap-2 px-4 py-2 text-xs">
                  <Save size={14} /> {t(lang, 'saveSite')}
                </button>
                <span className="text-[11px] opacity-60">{site.updatedAt ? new Date(site.updatedAt).toLocaleString() : '—'}</span>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};