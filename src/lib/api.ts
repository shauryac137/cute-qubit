import type { UserProgress } from '../data/progress';

export type User = {
  id: string;
  email: string;
  name: string;
  role: 'learner' | 'admin';
  isActive: boolean;
  createdAt: string;
  lastLoginAt: string | null;
};

export type Enrollment = {
  id: string;
  courseId: string;
  level: string;
  status: 'active' | 'completed' | 'dropped';
  enrolledAt: string;
  completedAt: string | null;
  course: {
    id: string;
    title: string;
    description: string;
    level: string;
    topic: string;
    icon: string;
    tint: string;
    xpReward: number;
  };
  totalLessons: number;
  completedLessons: number;
};

export type CourseSummary = {
  id: string;
  slug: string;
  title: string;
  description: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  topic: string;
  icon: string;
  tint: string;
  xpReward: number;
  published: boolean;
  archived?: boolean;
  prerequisiteCourseIds: string[];
  completedLessons: number;
  totalLessons: number;
};

export type Lesson = {
  id: string;
  title: string;
  summary: string;
  body: string;
  exercise: string;
  xp: number;
  orderIndex: number;
  labId: string | null;
  published: boolean;
  archived?: boolean;
};

export type Module = {
  id: string;
  title: string;
  description: string;
  orderIndex: number;
  lessonCount: number;
  lessons: Lesson[];
};

export type CourseDetail = {
  course: CourseSummary;
  modules: Module[];
};

export type Stats = {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
};

export type MeResponse = {
  user: User;
  progress: UserProgress;
  stats: Stats;
  enrollments: Enrollment[];
};

export type LessonCompleteResponse = {
  progress: UserProgress;
  stats: Stats;
  enrollments: Enrollment[];
};

export type LessonQuizQuestion = {
  id: string;
  question: string;
  options: string[];
};

export type LessonQuiz = {
  lessonId: string;
  quizId: string;
  passed: boolean;
  attempts: number;
  questions: LessonQuizQuestion[];
};

export type AdminUser = {
  id: string;
  email: string;
  name: string;
  role: 'learner' | 'admin';
  isActive: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  enrollmentCount: number;
  completedCourseCount: number;
  xp: number;
  completedLessons: number;
};

export type AdminCourse = {
  id: string;
  slug: string;
  title: string;
  description: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  topic: string;
  icon: string;
  tint: string;
  xpReward: number;
  published: boolean;
  archived?: boolean;
  prerequisiteCourseIds: string[];
  moduleCount: number;
  lessonCount: number;
  enrollmentCount: number;
};

export type AdminEnrollment = {
  id: string;
  user_id: string;
  course_id: string;
  level: string;
  status: string;
  enrolled_at: string;
  completed_at: string | null;
  user_name: string;
  user_email: string;
  course_title: string;
  course_level: string;
};

export type AuditEvent = {
  id: number;
  action: string;
  target_type: string;
  target_id: string;
  details: string;
  created_at: string;
  admin_name: string;
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api${path}`, {
    credentials: 'include',
    headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    ...options,
  });
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(data.error ?? 'Request failed', response.status);
  }
  return data as T;
}

export const api = {
  me: () => apiFetch<MeResponse>('/auth/me'),
  login: (email: string, password: string) =>
    apiFetch<MeResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  signup: (name: string, email: string, password: string, website = '') =>
    apiFetch<MeResponse>('/auth/signup', { method: 'POST', body: JSON.stringify({ name, email, password, website }) }),
  forgotPassword: (email: string) =>
    apiFetch<{ ok: true; devResetUrl?: string }>('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (token: string, password: string) =>
    apiFetch<{ ok: true }>('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, password }) }),
  verifyEmail: (token: string) =>
    apiFetch<{ ok: true; user: User }>('/auth/verify-email', { method: 'POST', body: JSON.stringify({ token }) }),
  resendVerification: (email: string) =>
    apiFetch<{ ok: true }>('/auth/resend-verification', { method: 'POST', body: JSON.stringify({ email }) }),
  logout: () => apiFetch<void>('/auth/logout', { method: 'POST' }),
  catalog: () => apiFetch<{ courses: CourseSummary[] }>('/catalog'),
  course: (id: string) => apiFetch<CourseDetail>(`/courses/${encodeURIComponent(id)}`),
  lessonQuiz: (id: string) => apiFetch<{ quiz: LessonQuiz }>(`/lessons/${encodeURIComponent(id)}/quiz`),
  submitLessonQuiz: (id: string, answers: Record<string, number>) =>
    apiFetch<{ passed: boolean; attempts: number; results: { id: string; correct: boolean }[]; explanations: { id: string; explanation: string }[] }>(
      `/lessons/${encodeURIComponent(id)}/quiz/attempt`,
      { method: 'POST', body: JSON.stringify({ answers }) },
    ),
  enrollments: () => apiFetch<{ enrollments: Enrollment[] }>('/enrollments'),
  enroll: (courseId: string) =>
    apiFetch<{ enrollment: { id: string; courseId: string; level: string; status: string } }>(
      '/enrollments',
      { method: 'POST', body: JSON.stringify({ courseId }) },
    ),
  dropEnrollment: (id: string) => apiFetch<void>(`/enrollments/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  progress: () => apiFetch<{ progress: UserProgress; stats: Stats; enrollments: Enrollment[] }>('/progress'),
  updateProgress: (progress: UserProgress) =>
    apiFetch<{ progress: UserProgress; stats: Stats }>('/progress', { method: 'PUT', body: JSON.stringify(progress) }),
  visit: () => apiFetch<{ stats: Stats; progress: UserProgress }>('/progress/visit', { method: 'POST' }),
  completeLesson: (lessonId: string) =>
    apiFetch<{ progress: UserProgress; stats: Stats; enrollments: Enrollment[] }>(
      `/lessons/${encodeURIComponent(lessonId)}/complete`,
      { method: 'POST' },
    ),
  adminStats: () => apiFetch<{
    users: number;
    activeUsers: number;
    enrollments: number;
    completions: number;
    streakDistribution: Record<string, number>;
    today: string;
    recentSignups: { name: string; email: string; created_at: string }[];
  }>('/admin/stats'),
  adminUsers: () => apiFetch<{ users: AdminUser[] }>('/admin/users'),
  adminCourses: () => apiFetch<{ courses: AdminCourse[] }>('/admin/courses'),
  adminCourse: (id: string) => apiFetch<CourseDetail>(`/admin/courses/${encodeURIComponent(id)}`),
  adminCreateCourse: (input: Record<string, unknown>) =>
    apiFetch<{ course: { id: string } }>('/admin/courses', { method: 'POST', body: JSON.stringify(input) }),
  adminUpdateCourse: (id: string, input: Record<string, unknown>) =>
    apiFetch<{ ok: true }>(`/admin/courses/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(input) }),
  adminDeleteCourse: (id: string) => apiFetch<void>(`/admin/courses/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  adminLessons: (courseId?: string) =>
    apiFetch<{ lessons: unknown[] }>(`/admin/lessons${courseId ? `?courseId=${encodeURIComponent(courseId)}` : ''}`),
  adminCreateLesson: (input: Record<string, unknown>) =>
    apiFetch<{ lesson: { id: string } }>('/admin/lessons', { method: 'POST', body: JSON.stringify(input) }),
  adminUpdateLesson: (id: string, input: Record<string, unknown>) =>
    apiFetch<{ ok: true }>(`/admin/lessons/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(input) }),
  adminDeleteLesson: (id: string) => apiFetch<void>(`/admin/lessons/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  adminEnrollments: () => apiFetch<{ enrollments: AdminEnrollment[] }>('/admin/enrollments'),
  adminAudit: () => apiFetch<{ events: AuditEvent[] }>('/admin/audit'),
  adminUpdateUser: (id: string, input: { role?: 'learner' | 'admin'; isActive?: boolean; name?: string }) =>
    apiFetch<{ user: User }>(`/admin/users/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(input) }),
  adminResetUserProgress: (id: string) =>
    apiFetch<{ ok: true }>(`/admin/users/${encodeURIComponent(id)}/progress`, { method: 'DELETE' }),
  adminReconcileUser: (id: string) =>
    apiFetch<{ progress: UserProgress; stats: Stats; canonicalXp: number; previousXp: number }>(
      `/admin/users/${encodeURIComponent(id)}/reconcile`,
      { method: 'POST' },
    ),
  adminSite: () => apiFetch<{ announcement: string; updatedAt: string | null }>('/admin/site'),
  updateSite: (announcement: string) =>
    apiFetch<{ ok: true; announcement: string }>('/admin/site', { method: 'PUT', body: JSON.stringify({ announcement }) }),
  tutorChat: (input: {
      question: string;
      history?: { role: 'qubi' | 'user'; text: string }[];
      circuit?: {
        numQubits: number;
        ops: unknown[];
        probabilities: { basis: string; prob: number }[];
      };
    }) => apiFetch<{ reply: string; model: string }>('/ai/tutor', { method: 'POST', body: JSON.stringify(input) }),
    assistantChat: (input: {
      question: string;
      page: string;
      pageTitle: string;
      lab?: { numQubits: number; ops: unknown[] };
      history?: { role: 'qubi' | 'user'; text: string }[];
    }) => apiFetch<{ reply: string; model: string }>('/ai/assistant', { method: 'POST', body: JSON.stringify(input) }),
    tutorSpeak: async (text: string): Promise<Blob> => {
      const response = await fetch('/api/ai/tts', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new ApiError(data.error ?? 'Voice synthesis failed', response.status);
      }
      return response.blob();
    },
    tutorTranscribe: async (audio: Blob): Promise<{ transcript: string }> => {
      const response = await fetch('/api/ai/stt', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': audio.type || 'audio/webm' },
        body: audio,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new ApiError(data.error ?? 'Speech recognition failed', response.status);
      }
      return data as { transcript: string };
    },
  };