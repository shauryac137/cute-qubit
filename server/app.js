import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import express from 'express';
import Parser from 'rss-parser';
import { getLessonQuiz } from './lessonQuizzes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CURRICULUM = JSON.parse(fs.readFileSync(path.join(__dirname, 'curriculum.json'), 'utf8'));
const COOKIE = 'cq_session';
const SESSION_DAYS = 7;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LEVEL_RE = /^(beginner|intermediate|advanced)$/;

// Canonical XP rules for the built-in challenges. Keep these in sync with the
// challenge data when a quiz or puzzle reward changes.
const QUIZ_XP = {
  'q-superposition': 35,
  'q-phase': 35,
  'q-entanglement': 40,
  'q-grover': 40,
  'q-noise': 40,
};
const PUZZLE_XP = {
  'pz-hzh': 60,
  'pz-bell': 70,
  'pz-anti-bell': 80,
  'pz-swap': 85,
  'pz-ghz': 100,
};

const BADGE_IDS = new Set([
  'first-spin',
  'bloch-pilot',
  'entangler',
  'quiz-whiz',
  'puzzle-master',
  'noise-buster',
  'lab-pilot',
]);

// Scroll-driven concept stories use their own stable IDs rather than lesson IDs.
const CONCEPT_STORY_IDS = new Set(['superposition', 'entanglement', 'interference', 'measurement']);
const CONCEPT_STORY_XP = 40;

// XP for non-lesson, non-quiz, non-puzzle milestones. These are fixed and
// cannot be used to inflate the total arbitrarily.
const BADGE_XP = {
  'bloch-pilot': 25,
  'entangler': 30,
  'noise-buster': 25,
  'lab-pilot': 25,
};

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parsePrerequisiteIds(value) {
  if (Array.isArray(value)) return value.filter((id) => typeof id === 'string');
  if (typeof value !== 'string' || !value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function normalizePrerequisiteIds(value) {
  return parsePrerequisiteIds(value);
}

function courseCompleted(db, userId, courseId) {
  const enrollment = db.prepare("SELECT status FROM enrollments WHERE user_id = ? AND course_id = ? AND status = 'completed'")
    .get(userId, courseId);
  if (enrollment) return true;
  const lessonIds = db.prepare('SELECT id FROM lessons WHERE course_id = ? AND published = 1 AND archived = 0').all(courseId);
  if (lessonIds.length === 0) return false;
  const progress = db.prepare('SELECT completed_lessons FROM user_progress WHERE user_id = ?').get(userId);
  let completed = [];
  try { completed = JSON.parse(progress?.completed_lessons || '[]'); } catch { completed = []; }
  const completedSet = new Set(completed);
  return lessonIds.every((lesson) => completedSet.has(lesson.id));
}

function publicLessonQuiz(quiz, attempt) {
  return {
    lessonId: quiz.lessonId,
    quizId: quiz.quizId,
    passed: Boolean(attempt?.passed),
    attempts: attempt?.attempts ?? 0,
    questions: quiz.questions.map((question) => ({
      id: question.id,
      question: question.question,
      options: question.options,
    })),
  };
}

function getLessonQuizState(db, userId, lessonId) {
  const quiz = getLessonQuiz(lessonId);
  if (!quiz) return null;
  const attempt = db.prepare('SELECT passed, answers, attempts FROM lesson_quiz_attempts WHERE user_id = ? AND lesson_id = ?')
    .get(userId, lessonId);
  return publicLessonQuiz({ ...quiz, lessonId }, attempt);
}

function getLessonForUser(db, userId, lessonId) {
  const lesson = db.prepare('SELECT * FROM lessons WHERE id = ? AND published = 1 AND archived = 0').get(lessonId);
  if (!lesson) return { lesson: null, enrolled: false };
  const enrollment = db.prepare("SELECT * FROM enrollments WHERE user_id = ? AND course_id = ? AND status != 'dropped'")
    .get(userId, lesson.course_id);
  return { lesson, enrolled: Boolean(enrollment) };
}

function submitLessonQuiz(db, userId, lessonId, answers) {
  const quiz = getLessonQuiz(lessonId);
  if (!quiz) return null;
  const normalized = isRecord(answers) ? answers : {};
  const results = quiz.questions.map((question) => ({
    id: question.id,
    correct: normalized[question.id] === question.correctIndex,
  }));
  const passed = results.length > 0 && results.every((result) => result.correct);
  const attempt = db.prepare('SELECT attempts FROM lesson_quiz_attempts WHERE user_id = ? AND lesson_id = ?').get(userId, lessonId);
  const attempts = (attempt?.attempts ?? 0) + 1;
  db.prepare(`
    INSERT INTO lesson_quiz_attempts (user_id, lesson_id, passed, answers, attempts, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id, lesson_id) DO UPDATE SET
      passed = excluded.passed,
      answers = excluded.answers,
      attempts = excluded.attempts,
      updated_at = excluded.updated_at
  `).run(userId, lessonId, passed ? 1 : 0, JSON.stringify(normalized), attempts, isoNow());
  return {
    passed,
    attempts,
    results,
    explanations: quiz.questions.map((question, index) => ({
      id: question.id,
      explanation: results[index].correct ? '' : question.explanation,
    })),
  };
}

function bad(res, status, error) {
  return res.status(status).json({ error });
}

function isoNow() {
  return new Date().toISOString();
}

function todayIST() {
  return new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function tokenHash(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function devMailEnabled(isProduction) {
  return !isProduction && process.env.ALLOW_DEV_MAIL !== '0';
}

function appBaseUrl() {
  return (process.env.PUBLIC_APP_URL || 'http://localhost:5173').replace(/\/+$/, '');
}

function sendMail(db, to, subject, body) {
  db.prepare('INSERT INTO mail_outbox (to_email, subject, body, created_at) VALUES (?, ?, ?, ?)')
    .run(to, subject, body, isoNow());
  console.log(`[mail] to=${to} subject=${subject}`);
}

function passwordResetLink(token) {
  return `${appBaseUrl()}/#/auth?mode=reset&token=${encodeURIComponent(token)}`;
}

function verificationLink(token) {
  return `${appBaseUrl()}/#/auth?mode=verify&token=${encodeURIComponent(token)}`;
}

function publicUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    isActive: Boolean(row.is_active),
    emailVerified: Boolean(row.email_verified),
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at,
  };
}

function defaultProgress() {
  return {
    xp: 0,
    streakDays: 0,
    lastVisitDate: todayIST(),
    completedLessons: [],
    completedQuizzes: [],
    puzzleStars: {},
    unlockedBadges: [],
    reducedMotionOverride: false,
  };
}

function stringArray(value) {
  return Array.isArray(value) ? value.filter((item) => typeof item === 'string' && item.length > 0) : [];
}

function sanitizePuzzleStarsValue(value) {
  if (!isRecord(value)) return {};
  const out = {};
  for (const [id, stars] of Object.entries(value)) {
    if (!Object.prototype.hasOwnProperty.call(PUZZLE_XP, id)) continue;
    const n = Number(stars);
    if (Number.isFinite(n) && n >= 1 && n <= 3) out[id] = Math.floor(n);
  }
  return out;
}

function validateCompletedLessons(db, userId, ids) {
  const valid = new Set();
  for (const id of stringArray(ids)) {
    if (CONCEPT_STORY_IDS.has(id)) {
      valid.add(id);
      continue;
    }
    const lesson = db.prepare('SELECT id, course_id FROM lessons WHERE id = ? AND published = 1 AND archived = 0').get(id);
    if (!lesson) continue;
    const enrollment = db.prepare("SELECT status FROM enrollments WHERE user_id = ? AND course_id = ? AND status != 'dropped'")
      .get(userId, lesson.course_id);
    if (!enrollment) continue;
    const quiz = getLessonQuizState(db, userId, id);
    if (quiz && !quiz.passed) continue;
    valid.add(id);
  }
  return [...valid];
}

function canonicalProgress(db, userId, progress) {
  const completedLessons = validateCompletedLessons(db, userId, progress?.completedLessons);
  const completedQuizzes = [...new Set(
    stringArray(progress?.completedQuizzes).filter((id) => Object.prototype.hasOwnProperty.call(QUIZ_XP, id)),
  )];
  const puzzleStars = sanitizePuzzleStarsValue(progress?.puzzleStars);
  const unlockedBadges = [...new Set(stringArray(progress?.unlockedBadges).filter((id) => BADGE_IDS.has(id)))];
  const lessonXp = completedLessons.reduce((total, id) => {
      if (CONCEPT_STORY_IDS.has(id)) return total + CONCEPT_STORY_XP;
      const row = db.prepare('SELECT xp FROM lessons WHERE id = ?').get(id);
      return total + (row?.xp ?? 0);
    }, 0);
  const quizXp = completedQuizzes.reduce((total, id) => total + (QUIZ_XP[id] ?? 0), 0);
  const puzzleXp = Object.entries(puzzleStars)
    .filter(([, stars]) => stars > 0)
    .reduce((total, [id]) => total + (PUZZLE_XP[id] ?? 0), 0);
  const bonusXp = unlockedBadges.reduce((total, id) => total + (BADGE_XP[id] ?? 0), 0);
  return {
    xp: lessonXp + quizXp + puzzleXp + bonusXp,
    completedLessons,
    completedQuizzes,
    puzzleStars,
    unlockedBadges,
    reducedMotionOverride: progress?.reducedMotionOverride === true,
  };
}

function getProgress(db, userId) {
  const row = db.prepare('SELECT * FROM user_progress WHERE user_id = ?').get(userId);
  const stats = getStats(db, userId);
  if (!row) return { ...defaultProgress(), streakDays: stats.currentStreak, lastVisitDate: stats.lastActiveDate ?? todayIST() };
  const parse = (value, fallback) => {
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  };
  const progress = canonicalProgress(db, userId, {
    xp: Number.isFinite(row.xp) ? row.xp : 0,
    completedLessons: parse(row.completed_lessons, []),
    completedQuizzes: parse(row.completed_quizzes, []),
    puzzleStars: parse(row.puzzle_stars, {}),
    unlockedBadges: parse(row.unlocked_badges, []),
    reducedMotionOverride: Boolean(row.reduced_motion_override),
  });
  return { ...progress, streakDays: stats.currentStreak, lastVisitDate: stats.lastActiveDate ?? todayIST() };
}

function saveProgress(db, userId, progress) {
  const now = isoNow();
  db.prepare(`
    INSERT INTO user_progress
      (user_id, xp, completed_lessons, completed_quizzes, puzzle_stars, unlocked_badges, reduced_motion_override, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      xp = excluded.xp,
      completed_lessons = excluded.completed_lessons,
      completed_quizzes = excluded.completed_quizzes,
      puzzle_stars = excluded.puzzle_stars,
      unlocked_badges = excluded.unlocked_badges,
      reduced_motion_override = excluded.reduced_motion_override,
      updated_at = excluded.updated_at
  `).run(
    userId,
    progress.xp,
    JSON.stringify(progress.completedLessons),
    JSON.stringify(progress.completedQuizzes),
    JSON.stringify(progress.puzzleStars),
    JSON.stringify(progress.unlockedBadges),
    progress.reducedMotionOverride ? 1 : 0,
    now,
  );
}

function getStats(db, userId) {
  const row = db.prepare('SELECT * FROM user_stats WHERE user_id = ?').get(userId);
  if (!row) return { currentStreak: 0, longestStreak: 0, lastActiveDate: null };
  return {
    currentStreak: row.current_streak,
    longestStreak: row.longest_streak,
    lastActiveDate: row.last_active_date,
  };
}

function saveStats(db, userId, stats) {
  db.prepare(`
    INSERT INTO user_stats (user_id, current_streak, longest_streak, last_active_date, updated_at)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      current_streak = excluded.current_streak,
      longest_streak = excluded.longest_streak,
      last_active_date = excluded.last_active_date,
      updated_at = excluded.updated_at
  `).run(userId, stats.currentStreak, stats.longestStreak, stats.lastActiveDate, isoNow());
}

function updateStreak(db, userId) {
  const today = todayIST();
  const stats = getStats(db, userId);
  let current = stats.currentStreak;
  let last = stats.lastActiveDate;
  if (!last) {
    current = 1;
  } else if (last === today) {
    // Already counted today.
  } else {
    const lastTime = new Date(`${last}T00:00:00Z`).getTime();
    const todayTime = new Date(`${today}T00:00:00Z`).getTime();
    const day = 24 * 60 * 60 * 1000;
    current = Math.round((todayTime - lastTime) / day) === 1 ? current + 1 : 1;
  }
  const next = {
    currentStreak: current,
    longestStreak: Math.max(stats.longestStreak, current),
    lastActiveDate: today,
  };
  saveStats(db, userId, next);
  return next;
}

function reconcileUserProgress(db, userId) {
  const row = db.prepare('SELECT xp FROM user_progress WHERE user_id = ?').get(userId);
  const previousXp = Number(row?.xp) || 0;
  const progress = getProgress(db, userId);
  const next = { ...progress, xp: progress.xp };
  saveProgress(db, userId, next);
  return { progress: next, stats: getStats(db, userId), canonicalXp: progress.xp, previousXp };
}

function getEnrollments(db, userId) {
  const rows = db.prepare(`
    SELECT e.*, c.title, c.description, c.level, c.topic, c.icon, c.tint, c.xp_reward, c.published
    FROM enrollments e
    JOIN courses c ON c.id = e.course_id
    WHERE e.user_id = ?
    ORDER BY e.enrolled_at DESC
  `).all(userId);
  const progress = getProgress(db, userId);
  return rows.map((row) => {
    const total = db.prepare('SELECT COUNT(*) AS n FROM lessons WHERE course_id = ? AND published = 1 AND archived = 0').get(row.course_id).n;
    const done = progress.completedLessons.filter((id) => {
      const lesson = db.prepare('SELECT course_id FROM lessons WHERE id = ?').get(id);
      return lesson?.course_id === row.course_id;
    }).length;
    return {
      id: row.id,
      courseId: row.course_id,
      level: row.level,
      status: row.status,
      enrolledAt: row.enrolled_at,
      completedAt: row.completed_at,
      course: {
        id: row.course_id,
        title: row.title,
        description: row.description,
        level: row.level,
        topic: row.topic,
        icon: row.icon,
        tint: row.tint,
        xpReward: row.xp_reward,
      },
      totalLessons: total,
      completedLessons: done,
    };
  });
}

function createSession(db, userId) {
  const token = crypto.randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString();
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .run(tokenHash(token), userId, expiresAt, isoNow());
  return { token, expiresAt };
}

function getUserFromToken(db, token) {
  if (!token) return null;
  const row = db.prepare(`
    SELECT u.*, s.expires_at
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ? AND u.is_active = 1
  `).get(tokenHash(token));
  if (!row) return null;
  if (Date.parse(row.expires_at) < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash(token));
    return null;
  }
  return row;
}

function readCookie(req, name) {
  const header = req.headers.cookie ?? '';
  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index === -1) continue;
    const key = part.slice(0, index).trim();
    if (key === name) {
      try {
        return decodeURIComponent(part.slice(index + 1).trim());
      } catch {
        return part.slice(index + 1).trim();
      }
    }
  }
  return null;
}

function requireAuth(db, req, res, next) {
  const token = readCookie(req, COOKIE);
  const user = getUserFromToken(db, token);
  if (!user) {
    bad(res, 401, 'Please sign in to continue.');
    return null;
  }
  req.user = user;
  if (next) next();
  return user;
}

function requireAdmin(db, req, res, next) {
  const user = requireAuth(db, req, res, null);
  if (!user) return null;
  if (user.role !== 'admin') {
    bad(res, 403, 'Admin access required.');
    return null;
  }
  if (next) next();
  return user;
}

function audit(db, adminId, action, targetType, targetId, details = {}) {
  db.prepare(`
    INSERT INTO admin_audit_log (admin_id, action, target_type, target_id, details, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(adminId, action, targetType, String(targetId), JSON.stringify(details), isoNow());
}

function seedAdmin(db) {
  const existing = db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get();
  if (existing) return;
  const email = (process.env.ADMIN_EMAIL || 'admin@cutequbit.local').trim().toLowerCase();
  if (process.env.NODE_ENV === 'production' && !process.env.ADMIN_PASSWORD) {
    throw new Error('ADMIN_PASSWORD must be set when NODE_ENV=production.');
  }
  const password = process.env.ADMIN_PASSWORD || 'Admin123!';
  const id = crypto.randomUUID();
  const passwordHash = bcrypt.hashSync(password, 12);
  db.prepare(`
    INSERT INTO users (id, email, password_hash, name, role, language, is_active, created_at)
    VALUES (?, ?, ?, ?, 'admin', 'en', 1, ?)
  `).run(id, email, passwordHash, 'Site Administrator', isoNow());
  console.log(`[cute-qubit] Admin ready: ${email}`);
  if (!process.env.ADMIN_PASSWORD) {
    console.log('[cute-qubit] Set ADMIN_EMAIL / ADMIN_PASSWORD before deploying; change this password immediately.');
  }
}

function applyCoursePrerequisites(db) {
  const update = db.prepare(`UPDATE courses SET prerequisite_course_ids = ? WHERE id = ? AND prerequisite_course_ids = '[]'`);
  for (const course of CURRICULUM.courses) {
    update.run(JSON.stringify(course.prerequisiteCourseIds ?? []), course.id);
  }
}

function seedCurriculum(db) {
  const count = db.prepare('SELECT COUNT(*) AS n FROM courses').get().n;
  if (count > 0) {
    applyCoursePrerequisites(db);
    return;
  }
  const now = isoNow();
  for (const course of CURRICULUM.courses) {
    db.prepare(`
      INSERT INTO courses
        (id, slug, title, description, level, topic, icon, tint, xp_reward, prerequisite_course_ids, published, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `).run(
      course.id,
      course.slug,
      course.title,
      course.description,
      course.level,
      course.topic,
      course.icon,
      course.tint,
      course.xpReward,
      JSON.stringify(course.prerequisiteCourseIds ?? []),
      now,
      now,
    );
    for (const [moduleIndex, mod] of course.modules.entries()) {
      db.prepare(`
        INSERT INTO modules (id, course_id, title, description, order_index)
        VALUES (?, ?, ?, ?, ?)
      `).run(mod.id, course.id, mod.title, mod.description ?? '', mod.orderIndex ?? moduleIndex);
      for (const [lessonIndex, lesson] of mod.lessons.entries()) {
        db.prepare(`
          INSERT INTO lessons
            (id, module_id, course_id, title, summary, body, exercise, lab_id, xp, order_index, published)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
        `).run(
          lesson.id,
          mod.id,
          course.id,
          lesson.title,
          lesson.summary ?? '',
          lesson.body ?? '',
          lesson.exercise ?? '',
          lesson.labId ?? null,
          lesson.xp ?? 20,
          lesson.orderIndex ?? lessonIndex,
        );
      }
    }
  }
  applyCoursePrerequisites(db);
}

function seedSite(db) {
  const existing = db.prepare("SELECT key FROM site_settings WHERE key = 'announcement'").get();
  if (!existing) {
    db.prepare('INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, ?)')
      .run('announcement', '', isoNow());
  }
}

function publicCourse(row, completedCount = 0, totalLessons = 0) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    level: row.level,
    topic: row.topic,
    icon: row.icon,
    tint: row.tint,
    xpReward: row.xp_reward,
    published: Boolean(row.published),
    archived: Boolean(row.archived),
    prerequisiteCourseIds: parsePrerequisiteIds(row.prerequisite_course_ids),
    completedLessons: completedCount,
    totalLessons,
  };
}

function publicLesson(row) {
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    body: row.body,
    exercise: row.exercise,
    xp: row.xp,
    orderIndex: row.order_index,
    labId: row.lab_id,
    published: Boolean(row.published),
    archived: Boolean(row.archived),
  };
}

function buildApp({ db, isProduction = false, seed = true }) {
  if (seed) {
    seedAdmin(db);
    seedCurriculum(db);
    seedSite(db);
  }

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));
  const attempts = new Map();
  function rateLimit(key, max, windowMs) {
    const now = Date.now();
    const entry = attempts.get(key) ?? { count: 0, reset: now + windowMs };
    if (now > entry.reset) {
      entry.count = 0;
      entry.reset = now + windowMs;
    }
    entry.count += 1;
    attempts.set(key, entry);
    return entry.count <= max;
  }

  const cleanupTimer = setInterval(() => {
    db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(new Date().toISOString());
    const now = Date.now();
    for (const [key, entry] of attempts) {
      if (now > entry.reset) attempts.delete(key);
    }
  }, 60 * 60 * 1000);
  cleanupTimer.unref?.();

  const allowedOrigins = new Set(
    (process.env.ALLOWED_ORIGINS
      || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174,http://localhost:4173,http://127.0.0.1:4173')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  );

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('X-Frame-Options', 'DENY');
        res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
        res.setHeader('Permissions-Policy', 'camera=(), microphone=(self), geolocation=()');
        res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
        res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
        res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    if (isProduction) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    res.setHeader(
      'Content-Security-Policy',
      isProduction
        ? "default-src 'self'; script-src 'self' https://plausible.io; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data:; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://plausible.io https://api.plausible.io; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'"
        : "default-src 'self'; script-src 'self' 'unsafe-inline' https://fonts.googleapis.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data:; font-src 'self' https://fonts.gstatic.com; connect-src 'self' ws://localhost:* ws://127.0.0.1:* http://localhost:* http://127.0.0.1:*; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
    );
    next();
  });

  app.use('/api', (req, res, next) => {
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Vary', 'Origin');
      if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
      // Browsers announce the initiator origin for cross-site requests. Rejecting
      // cross-site/same-site state changes closes CSRF even if an old or custom
      // client omits Origin. Non-browser clients that send neither are allowed
      // so server-to-server integrations continue to work.
      const fetchSite = req.headers['sec-fetch-site'];
      if (fetchSite === 'cross-site' || fetchSite === 'same-site') {
        return bad(res, 403, 'Cross-origin request rejected.');
      }
      const origin = req.headers.origin;
      if (!origin) return next();
      const self = `${req.protocol}://${req.headers.host}`;
      if (origin === self || allowedOrigins.has(origin)) return next();
      return bad(res, 403, 'Cross-origin request rejected.');
    });

  app.get('/api/health', (_req, res) => res.json({ ok: true }));

  app.get('/api/site', (_req, res) => {
    const row = db.prepare("SELECT value, updated_at FROM site_settings WHERE key = 'announcement'").get();
    res.json({ announcement: row?.value ?? '', updatedAt: row?.updated_at ?? null });
  });

  app.get('/api/catalog', (_req, res) => {
    const rows = db.prepare(`
      SELECT c.*,
        (SELECT COUNT(*) FROM modules m WHERE m.course_id = c.id) AS module_count,
        (SELECT COUNT(*) FROM lessons l WHERE l.course_id = c.id AND l.published = 1 AND l.archived = 0) AS lesson_count
      FROM courses c
      WHERE c.published = 1 AND c.archived = 0
      ORDER BY CASE c.level WHEN 'beginner' THEN 1 WHEN 'intermediate' THEN 2 ELSE 3 END, c.title
    `).all();
    res.json({ courses: rows.map((row) => publicCourse(row, 0, row.lesson_count)) });
  });

  app.get('/api/courses/:id', (req, res) => {
    const course = db.prepare('SELECT * FROM courses WHERE id = ? AND published = 1 AND archived = 0').get(req.params.id);
    if (!course) return bad(res, 404, 'Course not found.');
    const modules = db.prepare('SELECT * FROM modules WHERE course_id = ? ORDER BY order_index').all(course.id);
    const lessons = db.prepare('SELECT * FROM lessons WHERE course_id = ? AND published = 1 AND archived = 0 ORDER BY order_index').all(course.id);
    const lessonCounts = new Map();
    for (const lesson of lessons) lessonCounts.set(lesson.module_id, (lessonCounts.get(lesson.module_id) ?? 0) + 1);
    res.json({
      course: publicCourse(course, 0, lessons.length),
      modules: modules.map((mod) => ({
        id: mod.id,
        title: mod.title,
        description: mod.description,
        orderIndex: mod.order_index,
        lessonCount: lessonCounts.get(mod.id) ?? 0,
        lessons: lessons
          .filter((lesson) => lesson.module_id === mod.id)
          .map((lesson) => publicLesson(lesson)),
      })),
    });
  });

  app.post('/api/ai/tutor', async (req, res) => {
      const auth = requireAuth(db, req, res, () => {});
      if (res.headersSent) return;
      if (!rateLimit(`ai:${auth.id}:${req.ip}`, 30, 60 * 1000)) {
        return bad(res, 429, 'Too many tutor requests. Please wait a moment.');
      }
    const apiKey = process.env.FEATHERLESS_API_KEY;
    if (!apiKey) {
      return bad(res, 503, 'AI tutor is not configured.');
    }
    const question = typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 1500) : '';
    if (!question) return bad(res, 400, 'Question is required.');

    const circuit = isRecord(req.body?.circuit) ? req.body.circuit : {};
    const numQubits = Number.isFinite(Number(circuit.numQubits)) ? Number(circuit.numQubits) : 1;
    const opsSummary = Array.isArray(circuit.ops)
      ? circuit.ops.slice(0, 40).map((op) => JSON.stringify(op)).join(', ')
      : '';
    const probsSummary = Array.isArray(circuit.probabilities)
      ? circuit.probabilities
          .slice(0, 16)
          .map((p) => `${p.basis}: ${(Number(p.prob) * 100).toFixed(1)}%`)
          .join(', ')
      : '';

    const history = Array.isArray(req.body?.history)
      ? req.body.history
          .slice(-8)
          .filter((m) => isRecord(m) && (m.role === 'user' || m.role === 'qubi') && typeof m.text === 'string')
          .map((m) => ({
            role: m.role === 'qubi' ? 'assistant' : 'user',
            content: m.text.slice(0, 1500),
          }))
      : [];

    const systemPrompt = [
      'You are Qubi, a warm, encouraging, plain-language quantum computing tutor inside the Cute Qubit learning platform.',
      'Explain quantum concepts clearly for beginners using intuitive analogies and short paragraphs (2-5 sentences unless more detail is asked).',
      `Current Circuit Lab state: ${numQubits} qubit(s).`,
      opsSummary ? `Gates: [${opsSummary}].` : 'Gates: none yet (all qubits start in |0>).',
      probsSummary ? `Measurement probabilities: ${probsSummary}.` : '',
    ]
      .filter(Boolean)
      .join(' ');

    const model = process.env.FEATHERLESS_MODEL || 'Qwen/Qwen2.5-7B-Instruct';
    try {
      const response = await fetch('https://api.featherless.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          max_tokens: 300,
          temperature: 0.6,
          messages: [
            { role: 'system', content: systemPrompt },
            ...history,
            { role: 'user', content: question },
          ],
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        return bad(res, 502, data?.error?.message || 'AI tutor request failed.');
      }
      const reply = data?.choices?.[0]?.message?.content?.trim();
      if (!reply) return bad(res, 502, 'AI tutor returned an empty response.');
      return res.json({ reply, model });
    } catch {
      return bad(res, 502, 'Could not reach AI tutor service.');
    }
  });

  app.post('/api/ai/assistant', async (req, res) => {
      const auth = requireAuth(db, req, res, () => {});
      if (res.headersSent) return;
      if (!rateLimit(`ai-assistant:${auth.id}:${req.ip}`, 30, 60 * 1000)) {
        return bad(res, 429, 'Too many assistant requests. Please wait a moment.');
      }
    const apiKey = process.env.FEATHERLESS_API_KEY;
    if (!apiKey) {
      return bad(res, 503, 'AI assistant is not configured.');
    }
    const question = typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 1500) : '';
    if (!question) return bad(res, 400, 'Question is required.');

    const page = typeof req.body?.page === 'string' ? req.body.page.slice(0, 40) : 'unknown';
    const pageTitle = typeof req.body?.pageTitle === 'string' ? req.body.pageTitle.slice(0, 120) : 'this page';
    const lab = isRecord(req.body?.lab) ? req.body.lab : {};
    const numQubits = Number.isFinite(Number(lab.numQubits)) ? Number(lab.numQubits) : 0;
    const opsSummary = Array.isArray(lab.ops)
      ? lab.ops.slice(0, 40).map((op) => JSON.stringify(op)).join(', ')
      : '';

    const history = Array.isArray(req.body?.history)
      ? req.body.history
          .slice(-8)
          .filter((m) => isRecord(m) && (m.role === 'user' || m.role === 'qubi') && typeof m.text === 'string')
          .map((m) => ({
            role: m.role === 'qubi' ? 'assistant' : 'user',
            content: m.text.slice(0, 1500),
          }))
      : [];

    const systemPrompt = [
      'You are Qubi, a warm, encouraging, plain-language quantum computing assistant inside the Cute Qubit learning platform for teenagers.',
      'Answer in clear English with short paragraphs or bullet points. Use intuitive analogies and avoid unnecessary jargon; define any term you use.',
      `The learner is currently on the "${pageTitle}" page (route: ${page}). Use this page context to make your answer relevant.`,
      'If they ask about a circuit, refer to the lab state if provided. If they ask about courses, pricing, or navigation, keep it practical and friendly.',
      'Do not ask for personal or sensitive information. Do not claim to use real hardware unless the learner explicitly asks about a real device.',
      'If the request is ambiguous, ask one short clarifying question. Otherwise give a useful answer in 2-6 sentences.',
    ]
      .filter(Boolean)
      .join(' ');

    const labContext = numQubits
      ? `Circuit Lab state: ${numQubits} qubit(s). Gates: ${opsSummary || 'none yet (all qubits start in |0>)'}.`
      : '';

    const model = process.env.FEATHERLESS_MODEL || 'Qwen/Qwen2.5-7B-Instruct';
    try {
      const response = await fetch('https://api.featherless.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          'HTTP-Referer': 'https://cutequbit.example',
          'X-Title': 'Cute Qubit',
        },
        body: JSON.stringify({
          model,
          max_tokens: 350,
          temperature: 0.6,
          messages: [
            { role: 'system', content: [systemPrompt, labContext].filter(Boolean).join(' ') },
            ...history,
            { role: 'user', content: question },
          ],
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        return bad(res, 502, data?.error?.message || 'AI assistant request failed.');
      }
      const reply = data?.choices?.[0]?.message?.content?.trim();
      if (!reply) return bad(res, 502, 'AI assistant returned an empty response.');
      return res.json({ reply, model });
    } catch {
      return bad(res, 502, 'Could not reach AI assistant service.');
    }
  });

  app.post('/api/ai/tts', async (req, res) => {
      const auth = requireAuth(db, req, res, () => {});
      if (res.headersSent) return;
      if (!rateLimit(`tts:${auth.id}:${req.ip}`, 30, 60 * 1000)) {
        return bad(res, 429, 'Too many voice requests. Please wait a moment.');
      }
    const apiKey = process.env.GNANI_API_KEY;
    if (!apiKey) {
      return bad(res, 503, 'Voice synthesis is not configured.');
    }
    const text = typeof req.body?.text === 'string' ? req.body.text.trim().slice(0, 600) : '';
    if (!text) return bad(res, 400, 'Text is required.');

    try {
      const response = await fetch('https://api.vachana.ai/api/v1/tts/inference', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key-ID': apiKey,
        },
        body: JSON.stringify({
          text,
          voice: process.env.GNANI_TTS_VOICE || 'Shivani',
          model: 'timbre-v3.0',
          language: 'en-IN',
          audio_config: {
            sample_rate: 16000,
            encoding: 'linear_pcm',
            container: 'wav',
          },
        }),
      });
      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        return bad(res, 502, errText || 'Voice synthesis failed.');
      }
      const audioBuffer = Buffer.from(await response.arrayBuffer());
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'no-store');
      return res.send(audioBuffer);
    } catch {
      return bad(res, 502, 'Could not reach voice synthesis service.');
    }
  });

  app.post('/api/ai/stt', express.raw({ type: ['audio/*', 'application/octet-stream'], limit: '8mb' }), async (req, res) => {
      const auth = requireAuth(db, req, res, () => {});
      if (res.headersSent) return;
      if (!rateLimit(`stt:${auth.id}:${req.ip}`, 30, 60 * 1000)) {
        return bad(res, 429, 'Too many speech requests. Please wait a moment.');
      }
    const apiKey = process.env.GNANI_API_KEY;
    if (!apiKey) {
      return bad(res, 503, 'Speech recognition is not configured.');
    }
    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      return bad(res, 400, 'Audio data is required.');
    }

    try {
      const mimeType = typeof req.headers['content-type'] === 'string'
        ? req.headers['content-type'].split(';')[0].trim()
        : 'audio/wav';
      const ext = mimeType.includes('wav') ? 'wav' : mimeType.includes('mp4') ? 'm4a' : 'webm';
      const formData = new FormData();
      formData.append('audio_file', new Blob([req.body], { type: mimeType }), `recording.${ext}`);
      formData.append('model', 'prisma-v3.0');
      formData.append('language_code', 'en-IN');

      const response = await fetch('https://api.vachana.ai/stt/v3', {
        method: 'POST',
        headers: {
          'X-API-Key-ID': apiKey,
        },
        body: formData,
      });
      const rawText = await response.text().catch(() => '');
      if (!response.ok) {
        return bad(res, 502, rawText || 'Speech recognition failed.');
      }
      let data = {};
      try { data = JSON.parse(rawText); } catch { data = { transcript: rawText }; }
      const transcript = (data.transcript || data.text || data?.results?.[0]?.transcript || '').trim();
      return res.json({ transcript });
    } catch {
      return bad(res, 502, 'Could not reach speech recognition service.');
    }
  });

  const NEWS_FEEDS = [
    { name: 'Phys.org — Quantum Physics', url: 'https://phys.org/rss-feed/physics-news/quantum-physics/' },
    { name: 'The Quantum Insider', url: 'https://thequantuminsider.com/feed/' },
    { name: 'PRX Quantum (APS)', url: 'https://feeds.aps.org/rss/recent/prxquantum.xml' },
  ];
  const newsCache = { items: [], updatedAt: 0 };
  const NEWS_TTL_MS = 10 * 60 * 1000;

  function stripHtml(value) {
    return String(value ?? '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim();
  }

  function summarize(value) {
      const text = stripHtml(value).replace(/\s+/g, ' ').trim();
      return text.length > 340 ? `${text.slice(0, 340).replace(/\s+\S*$/, '')}…` : text;
    }

    function safeHttpUrl(value) {
      try {
        const url = new URL(String(value));
        return url.protocol === 'http:' || url.protocol === 'https:' ? url.toString() : '';
      } catch {
        return '';
      }
    }

  app.get('/api/news', async (req, res) => {
    if (newsCache.items.length && Date.now() - newsCache.updatedAt < NEWS_TTL_MS) {
      return res.json(newsCache);
    }
    const parser = new Parser({
      timeout: 9000,
      headers: { 'User-Agent': 'CuteQubitNews/1.0 (+https://cutequbit.example)' },
    });
    const results = await Promise.allSettled(
      NEWS_FEEDS.map(async (feed) => {
        const parsed = await parser.parseURL(feed.url);
        return {
          source: feed.name,
          items: (parsed.items ?? []).slice(0, 6).map((item) => {
                      const link = safeHttpUrl(item.link || item.guid);
                      if (!link) return null;
                      const rawDate = item.isoDate || item.pubDate || item.date;
                      const date = rawDate ? new Date(rawDate) : null;
                      return {
                        id: String(item.guid || link),
                        title: stripHtml(item.title),
                        link,
                        source: feed.name,
                        date: date && !Number.isNaN(date.getTime()) ? date.toISOString() : null,
                        summary: summarize(item.contentSnippet || item.content || item.summary),
                      };
                    }).filter(Boolean),
        };
      }),
    );

    const items = results
      .filter((result) => result.status === 'fulfilled')
      .flatMap((result) => result.value.items)
      .filter((item) => item.title && item.link)
      .sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime())
      .slice(0, 30);

    if (items.length) {
      const payload = {
        items,
        updatedAt: new Date().toISOString(),
        sourceCount: new Set(items.map((item) => item.source)).size,
      };
      newsCache.items = items;
      newsCache.updatedAt = Date.now();
      return res.json(payload);
    }
    if (newsCache.items.length) return res.json(newsCache);
    return bad(res, 502, 'News feeds are temporarily unavailable. Please try again shortly.');
  });

  app.post('/api/auth/signup', async (req, res) => {
      if (!rateLimit(`signup:${req.ip}`, 30, 15 * 60 * 1000)) return bad(res, 429, 'Too many signups. Try again later.');
          if (!rateLimit(`auth-ip:${req.ip}`, 240, 60 * 1000)) return bad(res, 429, 'Too many requests. Try again later.');
    if (typeof req.body?.website === 'string' && req.body.website.trim()) {
      return bad(res, 400, 'Invalid signup submission.');
    }
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (name.length < 2) return bad(res, 400, 'Please enter your name (at least 2 characters).');
    if (!EMAIL_RE.test(email)) return bad(res, 400, 'Please enter a valid email address.');
    if (password.length < 8) return bad(res, 400, 'Password must be at least 8 characters.');
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) return bad(res, 409, 'An account with this email already exists.');
    const id = crypto.randomUUID();
    const now = isoNow();
    const passwordHash = await bcrypt.hash(password, 12);
    db.prepare(`
      INSERT INTO users (id, email, password_hash, name, role, language, is_active, email_verified, created_at)
      VALUES (?, ?, ?, ?, 'learner', 'en', 1, 0, ?)
    `).run(id, email, passwordHash, name, now);
    const verificationToken = crypto.randomBytes(32).toString('base64url');
    db.prepare(`
      UPDATE users
      SET verification_token_hash = ?, verification_token_expires_at = ?
      WHERE id = ?
    `).run(
      tokenHash(verificationToken),
      new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      id,
    );
    if (devMailEnabled(isProduction)) {
      sendMail(db, email, 'Verify your Cute Qubit email',
        `Welcome to Cute Qubit.\n\nConfirm your email address:\n${verificationLink(verificationToken)}\n\nThis link expires in 24 hours.`);
    }
    db.prepare(`
      INSERT INTO user_progress (user_id, xp, completed_lessons, completed_quizzes, puzzle_stars, unlocked_badges, updated_at)
      VALUES (?, 0, '[]', '[]', '{}', '[]', ?)
    `).run(id, now);
    db.prepare(`
      INSERT INTO user_stats (user_id, current_streak, longest_streak, last_active_date, updated_at)
      VALUES (?, 0, 0, NULL, ?)
    `).run(id, now);
    const { token } = createSession(db, id);
    const stats = updateStreak(db, id);
    res.cookie(COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProduction,
      maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
      path: '/',
    });
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    res.status(201).json({
      user: publicUser(user),
      progress: getProgress(db, id),
      stats,
      enrollments: getEnrollments(db, id),
    });
  });

  app.post('/api/auth/login', async (req, res) => {
      if (!rateLimit(`login:${req.ip}:${String(req.body?.email ?? '').toLowerCase()}`, 10, 15 * 60 * 1000)) {
        return bad(res, 429, 'Too many sign-in attempts. Try again later.');
      }
      if (!rateLimit(`login-ip:${req.ip}`, 30, 15 * 60 * 1000)) {
        return bad(res, 429, 'Too many sign-in attempts. Try again later.');
      }
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!row || !bcrypt.compareSync(password, row.password_hash)) {
      return bad(res, 401, 'Incorrect email or password.');
    }
    if (!row.is_active) return bad(res, 403, 'This account is disabled. Contact an administrator.');
    if (isProduction && !row.email_verified) {
      return bad(res, 403, 'Please verify your email before signing in. Check your inbox for the verification link.');
    }
    db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').run(isoNow(), row.id);
    const { token } = createSession(db, row.id);
    const stats = updateStreak(db, row.id);
    res.cookie(COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProduction,
      maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
      path: '/',
    });
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(row.id);
    res.json({
      user: publicUser(user),
      progress: getProgress(db, row.id),
      stats,
      enrollments: getEnrollments(db, row.id),
    });
  });

  app.post('/api/auth/verify-email', (req, res) => {
      if (!rateLimit(`verify-email:${req.ip}`, 30, 15 * 60 * 1000)) return bad(res, 429, 'Too many attempts. Try again later.');
      const token = typeof req.body?.token === 'string' ? req.body.token : '';
    if (!token) return bad(res, 400, 'Verification token is required.');
    const row = db.prepare('SELECT * FROM users WHERE verification_token_hash = ?').get(tokenHash(token));
    if (!row || !row.verification_token_expires_at || Date.parse(row.verification_token_expires_at) < Date.now()) {
      return bad(res, 400, 'This verification link is invalid or has expired.');
    }
    db.prepare(`
      UPDATE users
      SET email_verified = 1, email_verified_at = ?, verification_token_hash = NULL, verification_token_expires_at = NULL
      WHERE id = ?
    `).run(isoNow(), row.id);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(row.id);
    res.json({ ok: true, user: publicUser(user) });
  });

  app.post('/api/auth/resend-verification', (req, res) => {
      if (!rateLimit(`resend-verification:${req.ip}`, 10, 15 * 60 * 1000)) return bad(res, 429, 'Too many requests. Try again later.');
      const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const row = email ? db.prepare('SELECT * FROM users WHERE email = ?').get(email) : null;
    if (row && row.is_active) {
      const token = crypto.randomBytes(32).toString('base64url');
      db.prepare('UPDATE users SET verification_token_hash = ?, verification_token_expires_at = ? WHERE id = ?')
        .run(tokenHash(token), new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), row.id);
      if (devMailEnabled(isProduction)) {
        sendMail(db, email, 'Verify your Cute Qubit email',
          `Confirm your email address:\n${verificationLink(token)}\n\nThis link expires in 24 hours.`);
      }
    }
    res.json({ ok: true });
  });

  app.post('/api/auth/forgot-password', (req, res) => {
      if (!rateLimit(`forgot-password:${req.ip}`, 10, 15 * 60 * 1000)) return bad(res, 429, 'Too many requests. Try again later.');
      const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const row = email ? db.prepare('SELECT * FROM users WHERE email = ?').get(email) : null;
    if (row && row.is_active) {
      const token = crypto.randomBytes(32).toString('base64url');
      db.prepare('UPDATE users SET reset_token_hash = ?, reset_token_expires_at = ? WHERE id = ?')
        .run(tokenHash(token), new Date(Date.now() + 60 * 60 * 1000).toISOString(), row.id);
      if (devMailEnabled(isProduction)) {
        sendMail(db, email, 'Reset your Cute Qubit password',
          `Someone asked to reset the password for your Cute Qubit account.\n\nReset it here:\n${passwordResetLink(token)}\n\nThis link expires in 60 minutes. If you did not ask for this, you can ignore this email.`);
        return res.json({ ok: true, devResetUrl: passwordResetLink(token) });
      }
    }
    // Always return the same response so the endpoint cannot be used to enumerate accounts.
    res.json({ ok: true });
  });

  app.post('/api/auth/reset-password', async (req, res) => {
      if (!rateLimit(`reset-password:${req.ip}`, 20, 15 * 60 * 1000)) return bad(res, 429, 'Too many attempts. Try again later.');
      const token = typeof req.body?.token === 'string' ? req.body.token : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!token) return bad(res, 400, 'Reset token is required.');
    if (password.length < 8) return bad(res, 400, 'Password must be at least 8 characters.');
    const row = db.prepare('SELECT * FROM users WHERE reset_token_hash = ?').get(tokenHash(token));
    if (!row || !row.reset_token_expires_at || Date.parse(row.reset_token_expires_at) < Date.now()) {
      return bad(res, 400, 'This reset link is invalid or has expired.');
    }
    const passwordHash = await bcrypt.hash(password, 12);
    db.prepare(`
      UPDATE users
      SET password_hash = ?, reset_token_hash = NULL, reset_token_expires_at = NULL
      WHERE id = ?
    `).run(passwordHash, row.id);
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(row.id);
    if (devMailEnabled(isProduction)) {
      sendMail(db, row.email, 'Your Cute Qubit password was changed',
        'Your password was changed. All existing sessions were signed out. If this was not you, contact an administrator.');
    }
    res.json({ ok: true });
  });

  app.get('/api/auth/dev/mail', (req, res) => {
    if (!devMailEnabled(isProduction)) return bad(res, 404, 'Not found.');
    const rows = db.prepare('SELECT * FROM mail_outbox WHERE opened_at IS NULL ORDER BY id').all();
    db.prepare('UPDATE mail_outbox SET opened_at = ? WHERE opened_at IS NULL').run(isoNow());
    res.json({ messages: rows.map((row) => ({
      id: row.id,
      to: row.to_email,
      subject: row.subject,
      body: row.body,
      createdAt: row.created_at,
    })) });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = readCookie(req, COOKIE);
    if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash(token));
    res.clearCookie(COOKIE, { httpOnly: true, sameSite: 'lax', secure: isProduction, path: '/' });
    res.status(204).end();
  });

  app.get('/api/auth/me', (req, res) => {
    const token = readCookie(req, COOKIE);
    const user = getUserFromToken(db, token);
    if (!user) return bad(res, 401, 'Please sign in to continue.');
    const userId = user.id;
    res.json({
      user: publicUser(user),
      progress: getProgress(db, userId),
      stats: updateStreak(db, userId),
      enrollments: getEnrollments(db, userId),
    });
  });

  app.get('/api/enrollments', (req, res) => {
    const user = requireAuth(db, req, res, () => {});
    if (!res.headersSent) res.json({ enrollments: getEnrollments(db, user.id) });
  });

  app.get('/api/lessons/:id/quiz', (req, res) => {
      const auth = requireAuth(db, req, res, () => {});
      if (res.headersSent) return;
      const { lesson, enrolled } = getLessonForUser(db, auth.id, req.params.id);
      if (!lesson) return bad(res, 404, 'Lesson not found.');
      if (!enrolled) return bad(res, 403, 'Enroll in this course to view this lesson.');
      const quiz = getLessonQuizState(db, auth.id, lesson.id);
      if (!quiz) return bad(res, 404, 'No lesson quiz for this lesson.');
      res.json({ quiz });
    });

    app.post('/api/lessons/:id/quiz/attempt', (req, res) => {
      const auth = requireAuth(db, req, res, () => {});
      if (res.headersSent) return;
      const { lesson, enrolled } = getLessonForUser(db, auth.id, req.params.id);
      if (!lesson) return bad(res, 404, 'Lesson not found.');
      if (!enrolled) return bad(res, 403, 'Enroll in this course to take this lesson quiz.');
      if (!getLessonQuiz(lesson.id)) return bad(res, 404, 'No lesson quiz for this lesson.');
      const result = submitLessonQuiz(db, auth.id, lesson.id, req.body?.answers);
      if (!result) return bad(res, 404, 'No lesson quiz for this lesson.');
      res.json(result);
    });

app.post('/api/enrollments', (req, res) => {
    const auth = requireAuth(db, req, res, () => {});
    if (res.headersSent) return;
    const courseId = req.body?.courseId;
    const course = db.prepare('SELECT * FROM courses WHERE id = ? AND published = 1').get(courseId);
    if (!course) return bad(res, 404, 'Course not found.');
    const existing = db.prepare('SELECT * FROM enrollments WHERE user_id = ? AND course_id = ? AND level = ?')
      .get(auth.id, course.id, course.level);
    if (existing) {
      return res.json({ enrollment: { id: existing.id, courseId: existing.course_id, level: existing.level, status: existing.status } });
    }
    const missing = parsePrerequisiteIds(course.prerequisite_course_ids)
      .filter((prerequisiteId) => !courseCompleted(db, auth.id, prerequisiteId));
    if (missing.length > 0) {
      return res.status(403).json({
        error: 'Complete the prerequisite course(s) before enrolling.',
        missingPrerequisites: missing,
      });
    }
    const id = crypto.randomUUID();
    db.prepare(`
      INSERT INTO enrollments (id, user_id, course_id, level, status, enrolled_at)
      VALUES (?, ?, ?, ?, 'active', ?)
    `).run(id, auth.id, course.id, course.level, isoNow());
    audit(db, auth.id, 'enroll', 'enrollment', id, { courseId: course.id });
    res.status(201).json({ enrollment: { id, courseId: course.id, level: course.level, status: 'active' } });
  });

  app.delete('/api/enrollments/:id', (req, res) => {
    const auth = requireAuth(db, req, res, () => {});
    if (res.headersSent) return;
    const row = db.prepare('SELECT * FROM enrollments WHERE id = ? AND user_id = ?').get(req.params.id, auth.id);
    if (!row) return bad(res, 404, 'Enrollment not found.');
    db.prepare('DELETE FROM enrollments WHERE id = ?').run(row.id);
    res.status(204).end();
  });

  app.get('/api/progress', (req, res) => {
    const auth = requireAuth(db, req, res, () => {});
    if (res.headersSent) return;
    res.json({
      progress: getProgress(db, auth.id),
      stats: updateStreak(db, auth.id),
      enrollments: getEnrollments(db, auth.id),
    });
  });

  app.put('/api/progress', (req, res) => {
      const auth = requireAuth(db, req, res, () => {});
      if (res.headersSent) return;
      const current = getProgress(db, auth.id);
      const body = req.body ?? {};
      // Never trust client-supplied XP or completion flags. Recompute the
      // canonical progress from verified lessons, known quiz/puzzle rewards, and
      // fixed badge bonuses; unknown IDs are dropped.
      const next = canonicalProgress(db, auth.id, {
        ...current,
        completedLessons: Array.isArray(body.completedLessons) ? body.completedLessons : current.completedLessons,
        completedQuizzes: Array.isArray(body.completedQuizzes) ? body.completedQuizzes : current.completedQuizzes,
        puzzleStars: isRecord(body.puzzleStars) ? body.puzzleStars : current.puzzleStars,
        unlockedBadges: Array.isArray(body.unlockedBadges) ? body.unlockedBadges : current.unlockedBadges,
        reducedMotionOverride: body.reducedMotionOverride === true,
      });
      saveProgress(db, auth.id, next);
      res.json({
        progress: { ...next, streakDays: current.streakDays, lastVisitDate: current.lastVisitDate },
        stats: getStats(db, auth.id),
      });
    });

  app.post('/api/progress/visit', (req, res) => {
    const auth = requireAuth(db, req, res, () => {});
    if (res.headersSent) return;
    const stats = updateStreak(db, auth.id);
    res.json({ stats, progress: getProgress(db, auth.id) });
  });

  app.post('/api/lessons/:id/complete', (req, res) => {
    const auth = requireAuth(db, req, res, () => {});
    if (res.headersSent) return;
    const lesson = db.prepare('SELECT * FROM lessons WHERE id = ? AND published = 1 AND archived = 0').get(req.params.id);
    if (!lesson) return bad(res, 404, 'Lesson not found.');
    const enrollment = db.prepare('SELECT * FROM enrollments WHERE user_id = ? AND course_id = ? AND status != \'dropped\'')
      .get(auth.id, lesson.course_id);
    if (!enrollment) return bad(res, 403, 'Enroll in this course to mark lessons complete.');
    const progress = getProgress(db, auth.id);
    if (!progress.completedLessons.includes(lesson.id)) {
      const quiz = getLessonQuizState(db, auth.id, lesson.id);
      if (quiz && !quiz.passed) {
        return res.status(409).json({ error: 'Complete the lesson quiz first.', quizRequired: true });
      }
    }
    if (progress.completedLessons.includes(lesson.id)) {
      return res.json({ progress, stats: getStats(db, auth.id), enrollments: getEnrollments(db, auth.id) });
    }
    const completedLessons = [...progress.completedLessons, lesson.id];
    let xp = progress.xp + Number(lesson.xp ?? 0);
    const unlockedBadges = [...progress.unlockedBadges];
    if (!unlockedBadges.includes('first-spin')) unlockedBadges.push('first-spin');
    const next = {
      ...progress,
      xp,
      completedLessons,
      unlockedBadges,
    };
    saveProgress(db, auth.id, next);
    const total = db.prepare('SELECT COUNT(*) AS n FROM lessons WHERE course_id = ? AND published = 1 AND archived = 0').get(lesson.course_id).n;
    if (completedLessons.filter((id) => {
      const row = db.prepare('SELECT course_id FROM lessons WHERE id = ?').get(id);
      return row?.course_id === lesson.course_id;
    }).length >= total) {
      db.prepare("UPDATE enrollments SET status = 'completed', completed_at = ? WHERE id = ?").run(isoNow(), enrollment.id);
    }
    res.json({
      progress: next,
      stats: getStats(db, auth.id),
      enrollments: getEnrollments(db, auth.id),
    });
  });

  app.get('/api/admin/stats', (req, res) => {
    const admin = requireAdmin(db, req, res, () => {});
    if (res.headersSent) return;
    const count = (sql) => db.prepare(sql).get().n;
    const today = todayIST();
    const users = count('SELECT COUNT(*) AS n FROM users');
    const activeUsers = db.prepare('SELECT COUNT(*) AS n FROM users WHERE date(last_login_at) = ?').get(todayIST()).n;
    const enrollments = count('SELECT COUNT(*) AS n FROM enrollments');
    const completions = db.prepare('SELECT completed_lessons FROM user_progress').all().reduce((sum, row) =>
      sum + JSON.parse(row.completed_lessons || '[]').length, 0);
    const streakRows = db.prepare('SELECT current_streak FROM user_stats').all();
    const streakDistribution = streakRows.reduce((acc, row) => {
      const key = row.current_streak === 0 ? '0' : row.current_streak <= 3 ? '1-3' : row.current_streak <= 7 ? '4-7' : '8+';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    res.json({
      users,
      activeUsers,
      enrollments,
      completions,
      streakDistribution,
      today,
      recentSignups: db.prepare('SELECT name, email, created_at FROM users ORDER BY created_at DESC LIMIT 5').all(),
    });
  });

  app.get('/api/admin/users', (req, res) => {
    const admin = requireAdmin(db, req, res, () => {});
    if (res.headersSent) return;
    const rows = db.prepare(`
      SELECT u.*,
        (SELECT COUNT(*) FROM enrollments e WHERE e.user_id = u.id) AS enrollment_count,
        (SELECT COUNT(*) FROM enrollments e WHERE e.user_id = u.id AND e.status = 'completed') AS completed_course_count
      FROM users u
      ORDER BY u.created_at DESC
    `).all();
    const progressRows = new Map(db.prepare('SELECT * FROM user_progress').all().map((row) => [row.user_id, row]));
    res.json({ users: rows.map((row) => {
      const progress = progressRows.get(row.id);
      return {
        id: row.id,
        email: row.email,
        name: row.name,
        role: row.role,
        language: row.language,
        isActive: Boolean(row.is_active),
        createdAt: row.created_at,
        lastLoginAt: row.last_login_at,
        enrollmentCount: row.enrollment_count,
        completedCourseCount: row.completed_course_count,
        xp: progress ? Number(progress.xp) || 0 : 0,
        completedLessons: progress ? JSON.parse(progress.completed_lessons || '[]').length : 0,
      };
    })});
  });

  app.patch('/api/admin/users/:id', (req, res) => {
    const admin = requireAdmin(db, req, res, () => {});
    if (res.headersSent) return;
    const target = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
    if (!target) return bad(res, 404, 'User not found.');
    const role = req.body?.role === 'admin' || req.body?.role === 'learner' ? req.body.role : target.role;
    const isActive = req.body?.isActive === undefined ? Boolean(target.is_active) : Boolean(req.body.isActive);
    const name = typeof req.body?.name === 'string' && req.body.name.trim() ? req.body.name.trim() : target.name;
    if ((role !== 'admin' || !isActive) && target.role === 'admin') {
      const adminCount = db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin' AND is_active = 1").get().n;
      if (adminCount <= 1) return bad(res, 400, 'At least one active administrator is required.');
    }
    db.prepare('UPDATE users SET role = ?, is_active = ?, name = ? WHERE id = ?').run(role, isActive ? 1 : 0, name, target.id);
    audit(db, admin.id, 'update_user', 'user', target.id, { role, isActive, name });
    res.json({ user: publicUser(db.prepare('SELECT * FROM users WHERE id = ?').get(target.id)) });
  });

  app.delete('/api/admin/users/:id/progress', (req, res) => {
    const admin = requireAdmin(db, req, res, () => {});
    if (res.headersSent) return;
    const target = db.prepare('SELECT id, role FROM users WHERE id = ?').get(req.params.id);
    if (!target) return bad(res, 404, 'User not found.');
    db.prepare('DELETE FROM user_progress WHERE user_id = ?').run(target.id);
    db.prepare('DELETE FROM user_stats WHERE user_id = ?').run(target.id);
    db.prepare("INSERT INTO user_progress (user_id, xp, completed_lessons, completed_quizzes, puzzle_stars, unlocked_badges, updated_at) VALUES (?, 20, '[]', '[]', '{}', '[]', ?)").run(target.id, isoNow());
    db.prepare("INSERT INTO user_stats (user_id, current_streak, longest_streak, last_active_date, updated_at) VALUES (?, 0, 0, NULL, ?)").run(target.id, isoNow());
    audit(db, admin.id, 'reset_progress', 'user', target.id, {});
    res.json({ ok: true });
  });

  app.post('/api/admin/users/:id/reconcile', (req, res) => {
    const admin = requireAdmin(db, req, res, () => {});
    if (res.headersSent) return;
    const target = db.prepare('SELECT id FROM users WHERE id = ?').get(req.params.id);
    if (!target) return bad(res, 404, 'User not found.');
    const result = reconcileUserProgress(db, target.id);
    audit(db, admin.id, 'reconcile_progress', 'user', target.id, { previousXp: result.previousXp, canonicalXp: result.canonicalXp });
    res.json(result);
  });

  app.get('/api/admin/enrollments', (req, res) => {
    const admin = requireAdmin(db, req, res, () => {});
    if (res.headersSent) return;
    const rows = db.prepare(`
      SELECT e.*, u.name AS user_name, u.email AS user_email, c.title AS course_title, c.level AS course_level
      FROM enrollments e
      JOIN users u ON u.id = e.user_id
      JOIN courses c ON c.id = e.course_id
      ORDER BY e.enrolled_at DESC
    `).all();
    res.json({ enrollments: rows });
  });

  app.get('/api/admin/courses', (req, res) => {
    const admin = requireAdmin(db, req, res, () => {});
    if (res.headersSent) return;
    const rows = db.prepare(`
      SELECT c.*,
        (SELECT COUNT(*) FROM modules m WHERE m.course_id = c.id) AS module_count,
        (SELECT COUNT(*) FROM lessons l WHERE l.course_id = c.id) AS lesson_count,
        (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS enrollment_count
      FROM courses c
      ORDER BY c.level, c.title
    `).all();
    res.json({ courses: rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      description: row.description,
      level: row.level,
      topic: row.topic,
      icon: row.icon,
      tint: row.tint,
      xpReward: row.xp_reward,
      published: Boolean(row.published),
      moduleCount: row.module_count,
      lessonCount: row.lesson_count,
      enrollmentCount: row.enrollment_count,
    }))});
  });

  app.get('/api/admin/courses/:id', (req, res) => {
    const admin = requireAdmin(db, req, res, () => {});
    if (res.headersSent) return;
    const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.id);
    if (!course) return bad(res, 404, 'Course not found.');
    const modules = db.prepare('SELECT * FROM modules WHERE course_id = ? ORDER BY order_index').all(course.id);
    const lessons = db.prepare('SELECT * FROM lessons WHERE course_id = ? ORDER BY order_index').all(course.id);
    const lessonCounts = new Map();
    for (const lesson of lessons) lessonCounts.set(lesson.module_id, (lessonCounts.get(lesson.module_id) ?? 0) + 1);
    res.json({
      course: publicCourse(course, 0, lessons.length),
      modules: modules.map((mod) => ({
        id: mod.id,
        title: mod.title,
        description: mod.description,
        orderIndex: mod.order_index,
        lessonCount: lessonCounts.get(mod.id) ?? 0,
        lessons: lessons
          .filter((lesson) => lesson.module_id === mod.id)
          .map((lesson) => publicLesson(lesson)),
      })),
    });
  });

  app.post('/api/admin/courses', (req, res) => {
    const admin = requireAdmin(db, req, res, () => {});
    if (res.headersSent) return;
    const body = req.body ?? {};
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (title.length < 3) return bad(res, 400, 'Course title is required.');
    const level = LEVEL_RE.test(body.level) ? body.level : 'beginner';
    const prereqs = normalizePrerequisiteIds(body.prerequisiteCourseIds ?? body.prerequisite_course_ids ?? []);
    const id = crypto.randomUUID();
    const now = isoNow();
    db.prepare(`
      INSERT INTO courses (id, slug, title, description, level, topic, icon, tint, xp_reward, prerequisite_course_ids, published, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      body.slug || `course-${id.slice(0, 8)}`,
      title,
      typeof body.description === 'string' ? body.description : '',
      level,
      typeof body.topic === 'string' ? body.topic : 'General',
      typeof body.icon === 'string' ? body.icon : '🧠',
      typeof body.tint === 'string' ? body.tint : 'sky',
      Number.isFinite(Number(body.xpReward)) ? Math.max(0, Math.floor(Number(body.xpReward))) : 100,
      JSON.stringify(prereqs),
      body.published === false ? 0 : 1,
      now,
      now,
    );
    audit(db, admin.id, 'create_course', 'course', id, { title });
    res.status(201).json({ course: { id } });
  });

  app.put('/api/admin/courses/:id', (req, res) => {
    const admin = requireAdmin(db, req, res, () => {});
    if (res.headersSent) return;
    const existing = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.id);
    if (!existing) return bad(res, 404, 'Course not found.');
    const body = req.body ?? {};
    const title = typeof body.title === 'string' && body.title.trim() ? body.title.trim() : existing.title;
    const level = LEVEL_RE.test(body.level) ? body.level : existing.level;
    const prereqs = body.prerequisiteCourseIds === undefined && body.prerequisite_course_ids === undefined
      ? existing.prerequisite_course_ids
      : JSON.stringify(normalizePrerequisiteIds(body.prerequisiteCourseIds ?? body.prerequisite_course_ids ?? []));
    db.prepare(`
      UPDATE courses
      SET title = ?, description = ?, level = ?, topic = ?, icon = ?, tint = ?,
          xp_reward = ?, prerequisite_course_ids = ?, published = ?, archived = ?, updated_at = ?
      WHERE id = ?
    `).run(
      title,
      typeof body.description === 'string' ? body.description : existing.description,
      level,
      typeof body.topic === 'string' ? body.topic : existing.topic,
      typeof body.icon === 'string' ? body.icon : existing.icon,
      typeof body.tint === 'string' ? body.tint : existing.tint,
      Number.isFinite(Number(body.xpReward)) ? Math.max(0, Math.floor(Number(body.xpReward))) : existing.xp_reward,
      prereqs,
      body.published === false ? 0 : 1,
      body.archived === undefined ? existing.archived : (body.archived ? 1 : 0),
      isoNow(),
      existing.id,
    );
    audit(db, admin.id, 'update_course', 'course', existing.id, { title, level, published: body.published });
    res.json({ ok: true });
  });

  app.delete('/api/admin/courses/:id', (req, res) => {
    const admin = requireAdmin(db, req, res, () => {});
    if (res.headersSent) return;
    const existing = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.id);
    if (!existing) return bad(res, 404, 'Course not found.');
    db.prepare('DELETE FROM courses WHERE id = ?').run(existing.id);
    audit(db, admin.id, 'delete_course', 'course', existing.id, { title: existing.title });
    res.status(204).end();
  });

  app.get('/api/admin/lessons', (req, res) => {
    const admin = requireAdmin(db, req, res, () => {});
    if (res.headersSent) return;
    const courseId = req.query.courseId;
    const rows = courseId
      ? db.prepare('SELECT * FROM lessons WHERE course_id = ? ORDER BY order_index').all(courseId)
      : db.prepare('SELECT * FROM lessons ORDER BY course_id, order_index').all();
    res.json({ lessons: rows });
  });

  app.post('/api/admin/lessons', (req, res) => {
    const admin = requireAdmin(db, req, res, () => {});
    if (res.headersSent) return;
    const body = req.body ?? {};
    const moduleId = body.moduleId;
    const courseId = body.courseId;
    const module = db.prepare('SELECT * FROM modules WHERE id = ? AND course_id = ?').get(moduleId, courseId);
    if (!module) return bad(res, 400, 'Choose a valid module and course.');
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (title.length < 3) return bad(res, 400, 'Lesson title is required.');
    const id = crypto.randomUUID();
    const maxOrder = db.prepare('SELECT COALESCE(MAX(order_index), -1) AS n FROM lessons WHERE module_id = ?').get(moduleId).n;
    db.prepare(`
      INSERT INTO lessons
        (id, module_id, course_id, title, summary, body, exercise, lab_id, xp, order_index, published, archived)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      moduleId,
      courseId,
      title,
      typeof body.summary === 'string' ? body.summary : '',
      typeof body.body === 'string' ? body.body : '',
      typeof body.exercise === 'string' ? body.exercise : '',
      typeof body.labId === 'string' ? body.labId : null,
      Number.isFinite(Number(body.xp)) ? Math.max(0, Math.floor(Number(body.xp))) : 20,
      maxOrder + 1,
      body.published === false ? 0 : 1,
      body.archived ? 1 : 0,
    );
    audit(db, admin.id, 'create_lesson', 'lesson', id, { title, courseId });
    res.status(201).json({ lesson: { id } });
  });

  app.put('/api/admin/lessons/:id', (req, res) => {
    const admin = requireAdmin(db, req, res, () => {});
    if (res.headersSent) return;
    const existing = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.id);
    if (!existing) return bad(res, 404, 'Lesson not found.');
    const body = req.body ?? {};
    db.prepare(`
      UPDATE lessons
      SET title = ?, summary = ?, body = ?, exercise = ?,
          lab_id = ?, xp = ?, order_index = ?, published = ?, archived = ?
      WHERE id = ?
    `).run(
      typeof body.title === 'string' && body.title.trim() ? body.title.trim() : existing.title,
      typeof body.summary === 'string' ? body.summary : existing.summary,
      typeof body.body === 'string' ? body.body : existing.body,
      typeof body.exercise === 'string' ? body.exercise : existing.exercise,
      body.labId === undefined ? existing.lab_id : body.labId,
      Number.isFinite(Number(body.xp)) ? Math.max(0, Math.floor(Number(body.xp))) : existing.xp,
      Number.isFinite(Number(body.orderIndex)) ? Math.max(0, Math.floor(Number(body.orderIndex))) : existing.order_index,
      body.published === false ? 0 : 1,
      body.archived === undefined ? existing.archived : (body.archived ? 1 : 0),
      existing.id,
    );
    audit(db, admin.id, 'update_lesson', 'lesson', existing.id, { title: body.title });
    res.json({ ok: true });
  });

  app.delete('/api/admin/lessons/:id', (req, res) => {
    const admin = requireAdmin(db, req, res, () => {});
    if (res.headersSent) return;
    const existing = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.id);
    if (!existing) return bad(res, 404, 'Lesson not found.');
    db.prepare('DELETE FROM lessons WHERE id = ?').run(existing.id);
    audit(db, admin.id, 'delete_lesson', 'lesson', existing.id, { title: existing.title });
    res.status(204).end();
  });

  app.get('/api/admin/audit', (req, res) => {
    const admin = requireAdmin(db, req, res, () => {});
    if (res.headersSent) return;
    const rows = db.prepare(`
      SELECT a.*, u.name AS admin_name
      FROM admin_audit_log a
      JOIN users u ON u.id = a.admin_id
      ORDER BY a.created_at DESC
      LIMIT 100
    `).all();
    res.json({ events: rows });
  });

  app.get('/api/admin/site', (req, res) => {
    const admin = requireAdmin(db, req, res, () => {});
    if (res.headersSent) return;
    const row = db.prepare("SELECT value, updated_at FROM site_settings WHERE key = 'announcement'").get();
    res.json({ announcement: row?.value ?? '', updatedAt: row?.updated_at ?? null });
  });

  app.put('/api/admin/site', (req, res) => {
    const admin = requireAdmin(db, req, res, () => {});
    if (res.headersSent) return;
    const announcement = typeof req.body?.announcement === 'string' ? req.body.announcement.trim().slice(0, 500) : '';
    db.prepare(`
      INSERT INTO site_settings (key, value, updated_at) VALUES ('announcement', ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
    `).run(announcement, isoNow());
    audit(db, admin.id, 'update_site', 'site', 'announcement', { length: announcement.length });
    res.json({ ok: true, announcement });
  });

  app.use((err, _req, res, _next) => {
    console.error(err);
    if (res.headersSent) return;
    res.status(500).json({ error: 'Server error' });
  });

  return app;
}

export { buildApp, seedAdmin, seedCurriculum, defaultProgress, getProgress, updateStreak };