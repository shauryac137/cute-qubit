import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { buildApp } from './app.js';
import { createDb } from './db.js';
import { LESSON_QUIZZES } from './lessonQuizzes.js';

process.env.ADMIN_EMAIL = 'admin@test.local';
process.env.ADMIN_PASSWORD = 'Admin123!';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cute-qubit-test-'));
const dbPath = path.join(dir, 'test.db');
const db = createDb(dbPath);
const app = buildApp({ db, isProduction: false, seed: true });

const agent = request.agent(app);
const adminAgent = request.agent(app);

async function completeLesson(agent, lessonId) {
  const quizRes = await agent.get(`/api/lessons/${lessonId}/quiz`);
  if (quizRes.status === 200) {
    const quiz = LESSON_QUIZZES[lessonId];
    const answers = Object.fromEntries(quiz.questions.map((question) => [question.id, question.correctIndex]));
    await agent.post(`/api/lessons/${lessonId}/quiz/attempt`).send({ answers }).expect(200);
  }
  return agent.post(`/api/lessons/${lessonId}/complete`).expect(200);
}

afterAll(() => {
  db.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

describe('Cute Qubit API', () => {
  it('health and public catalog expose multiple levels', async () => {
    const health = await request(app).get('/api/health').expect(200);
    expect(health.body.ok).toBe(true);
    const catalog = await request(app).get('/api/catalog').expect(200);
    expect(catalog.body.courses.length).toBeGreaterThanOrEqual(5);
    expect(new Set(catalog.body.courses.map((c) => c.level))).toEqual(new Set(['beginner', 'intermediate', 'advanced']));
    for (const course of catalog.body.courses) {
      expect(course.totalLessons).toBeGreaterThan(0);
      expect(['beginner', 'intermediate', 'advanced']).toContain(course.level);
    }
  });

  it('signup validates input, logs in, and protects admin routes', async () => {
    await request(app).post('/api/auth/signup')
      .send({ name: 'A', email: 'weak@example.com', password: 'short' })
      .expect(400);

    await request(app).post('/api/auth/signup')
      .set('X-Forwarded-For', '203.0.113.42')
      .send({ name: 'Spam Bot', email: 'spam@example.com', password: 'Password123!', website: 'https://spam.example' })
      .expect(400);

    const signup = await agent.post('/api/auth/signup')
      .send({ name: 'Learner One', email: 'learner@example.com', password: 'Password123!' })
      .expect(201);
    expect(signup.body.user.role).toBe('learner');
    expect(signup.body.progress.xp).toBe(0);

    await request(app).post('/api/auth/signup')
      .send({ name: 'Learner One', email: 'learner@example.com', password: 'Password123!' })
      .expect(409);

    await agent.get('/api/auth/me').expect(200);
    await agent.get('/api/admin/users').expect(403);

    await agent.post('/api/auth/logout').expect(204);
    await agent.get('/api/auth/me').expect(401);
  });

  it('enrolls, tracks lesson completion, and enforces enrollment', async () => {
    await agent.post('/api/auth/signup')
      .send({ name: 'Learner Two', email: 'learner-two@example.com', password: 'Password123!' })
      .expect(201);

    const detail = await request(app).get('/api/courses/foundations').expect(200);
    const lessonId = detail.body.modules[0].lessons[0].id;
    expect(lessonId).toBeTruthy();

    await agent.post('/api/enrollments').send({ courseId: 'foundations' }).expect(201);
        const firstEnroll = await agent.post('/api/enrollments').send({ courseId: 'foundations' });
        expect([200, 201]).toContain(firstEnroll.status);

        const complete = await completeLesson(agent, lessonId);
        expect(complete.body.progress.completedLessons).toContain(lessonId);
        expect(complete.body.progress.xp).toBeGreaterThanOrEqual(20);

        await agent.post('/api/lessons/does-not-exist/complete').expect(404);

        const progress = await agent.get('/api/progress').expect(200);
    expect(progress.body.enrollments.length).toBeGreaterThan(0);
    expect(progress.body.stats.currentStreak).toBeGreaterThanOrEqual(1);
  });

  it('enforces course prerequisites before enrollment', async () => {
    const learner = request.agent(app);
    await learner.post('/api/auth/signup')
      .send({ name: 'Prereq Learner', email: 'prereq@example.com', password: 'Password123!' })
      .expect(201);

    const blocked = await learner.post('/api/enrollments').send({ courseId: 'algorithms' }).expect(403);
    expect(blocked.body.missingPrerequisites).toEqual(expect.arrayContaining(['foundations', 'gates-circuits']));

    for (const courseId of ['foundations', 'gates-circuits']) {
      const detail = await request(app).get(`/api/courses/${courseId}`).expect(200);
      const lessonIds = detail.body.modules.flatMap((mod) => mod.lessons).map((lesson) => lesson.id);
      await learner.post('/api/enrollments').send({ courseId }).expect(201);
      for (const lessonId of lessonIds) {
        await completeLesson(learner, lessonId);
      }
    }

    const allowed = await learner.post('/api/enrollments').send({ courseId: 'algorithms' }).expect(201);
    expect(allowed.body.enrollment.status).toBe('active');
  });

  it('requires and grades lesson quizzes before completion', async () => {
    const learner = request.agent(app);
    await learner.post('/api/auth/signup')
      .send({ name: 'Quiz Learner', email: 'quiz@example.com', password: 'Password123!' })
      .expect(201);
    await learner.post('/api/enrollments').send({ courseId: 'foundations' }).expect(201);

    const lessonId = 'foundations-1-1';
    await learner.post(`/api/lessons/${lessonId}/complete`).expect(409);

    const quizRes = await learner.get(`/api/lessons/${lessonId}/quiz`).expect(200);
    expect(quizRes.body.quiz.questions).toHaveLength(2);
    expect(quizRes.body.quiz.questions[0]).not.toHaveProperty('correctIndex');
    const quiz = LESSON_QUIZZES[lessonId];

    const wrongAnswers = Object.fromEntries(quiz.questions.map((question) => [question.id, 0]));
    await learner.post(`/api/lessons/${lessonId}/quiz/attempt`)
      .send({ answers: wrongAnswers })
      .expect(200)
      .then((response) => expect(response.body.passed).toBe(false));

    const correctAnswers = Object.fromEntries(quiz.questions.map((question) => [question.id, question.correctIndex]));
    const passed = await learner.post(`/api/lessons/${lessonId}/quiz/attempt`)
      .send({ answers: correctAnswers })
      .expect(200);
    expect(passed.body.passed).toBe(true);
    expect(passed.body.attempts).toBe(2);

    await learner.post(`/api/lessons/${lessonId}/complete`).expect(200);
  });

  it('admin can manage users, courses, lessons, and site text', async () => {
    const login = await adminAgent.post('/api/auth/login')
      .send({ email: 'admin@test.local', password: 'Admin123!' })
      .expect(200);
    expect(login.body.user.role).toBe('admin');

    const stats = await adminAgent.get('/api/admin/stats').expect(200);
    expect(stats.body.users).toBeGreaterThan(0);

    const users = await adminAgent.get('/api/admin/users').expect(200);
    expect(users.body.users.length).toBeGreaterThan(0);
    expect(users.body.users[0]).toHaveProperty('role');

    const courses = await adminAgent.get('/api/admin/courses').expect(200);
    expect(courses.body.courses.length).toBeGreaterThanOrEqual(6);
    const course = courses.body.courses.find((c) => c.id === 'foundations');

    const updated = await adminAgent.put(`/api/admin/courses/${course.id}`)
      .send({ published: false, title: 'Quantum Foundations (draft)' })
      .expect(200);
    expect(updated.body.ok).toBe(true);

    const catalog = await request(app).get('/api/catalog').expect(200);
    expect(catalog.body.courses.find((c) => c.id === 'foundations')).toBeUndefined();

    const detail = await adminAgent.get(`/api/admin/courses/${course.id}`).expect(200);
    expect(detail.body.modules.length).toBeGreaterThan(0);
    const firstModule = detail.body.modules[0];
    const created = await adminAgent.post('/api/admin/lessons')
      .send({
        courseId: course.id,
        moduleId: firstModule.id,
        title: 'Admin Lesson',
        body: 'Created by the admin test.',
        exercise: 'Complete the lesson.',
        xp: 10,
      })
      .expect(201);
    expect(created.body.lesson.id).toBeTruthy();

    const detailAfterCreate = await adminAgent.get(`/api/admin/courses/${course.id}`).expect(200);
    const createdLesson = detailAfterCreate.body.modules
      .flatMap((mod) => mod.lessons)
      .find((lesson) => lesson.id === created.body.lesson.id);
    expect(createdLesson).toMatchObject({
      archived: false,
    });

    await adminAgent.put(`/api/admin/courses/${course.id}`)
      .send({ published: true, title: 'Quantum Foundations' })
      .expect(200);
    const publicCourseBeforeArchive = await request(app).get(`/api/courses/${course.id}`).expect(200);
    expect(publicCourseBeforeArchive.body.modules.flatMap((mod) => mod.lessons))
      .toContainEqual(expect.objectContaining({ id: created.body.lesson.id }));

    await adminAgent.put(`/api/admin/lessons/${created.body.lesson.id}`)
      .send({ archived: true })
      .expect(200);
    const publicDetailAfterArchive = await request(app).get(`/api/courses/${course.id}`).expect(200);
    expect(publicDetailAfterArchive.body.modules.flatMap((mod) => mod.lessons))
      .not.toContainEqual(expect.objectContaining({ id: created.body.lesson.id }));

    await adminAgent.put(`/api/admin/lessons/${created.body.lesson.id}`)
      .send({ archived: false })
      .expect(200);
    const publicDetailAfterRestore = await request(app).get(`/api/courses/${course.id}`).expect(200);
    expect(publicDetailAfterRestore.body.modules.flatMap((mod) => mod.lessons))
      .toContainEqual(expect.objectContaining({ id: created.body.lesson.id }));

    const learner = request.agent(app);
    await learner.post('/api/auth/signup')
      .send({ name: 'Reconcile', email: 'reconcile@example.com', password: 'Password123!' })
      .expect(201);
    await learner.put('/api/progress')
      .send({ xp: 999999, completedLessons: [], completedQuizzes: [], puzzleStars: {}, unlockedBadges: [] })
      .expect(200);
    const learners = await adminAgent.get('/api/admin/users').expect(200);
    const target = learners.body.users.find((user) => user.email === 'reconcile@example.com');
    expect(target).toBeTruthy();
    const reconciled = await adminAgent.post(`/api/admin/users/${target.id}/reconcile`).expect(200);
    expect(reconciled.body.canonicalXp).toBe(0);
    expect(reconciled.body.progress.xp).toBe(0);

    await adminAgent.put(`/api/admin/courses/${course.id}`)
      .send({ published: true, title: 'Quantum Foundations' })
      .expect(200);

    const site = await adminAgent.get('/api/admin/site').expect(200);
    expect(site.body).toHaveProperty('announcement');
    await adminAgent.put('/api/admin/site').send({ announcement: 'Hello students' }).expect(200);
    const publicSite = await request(app).get('/api/site').expect(200);
    expect(publicSite.body.announcement).toBe('Hello students');
  });

  it('issues verification and password-reset tokens through the dev mail transport', async () => {
    const learner = request.agent(app);
    await learner.post('/api/auth/signup')
      .send({ name: 'Reset Me', email: 'reset@example.com', password: 'Password123!' })
      .expect(201);

    const signupMails = await request(app).get('/api/auth/dev/mail').expect(200);
    const verifyMail = signupMails.body.messages.find((message) =>
      message.to === 'reset@example.com' && message.subject.includes('Verify'));
    expect(verifyMail).toBeTruthy();
    const verifyUrl = verifyMail.body.match(/https?:\/\/[^\s]+/)?.[0];
    expect(verifyUrl).toBeTruthy();
    const verifyToken = new URLSearchParams(new URL(verifyUrl).hash.replace(/^#\/auth\?/, '')).get('token');
    expect(verifyToken).toBeTruthy();

    const verified = await request(app).post('/api/auth/verify-email').send({ token: verifyToken }).expect(200);
    expect(verified.body.user.emailVerified).toBe(true);

    await request(app).post('/api/auth/forgot-password')
      .send({ email: 'reset@example.com' })
      .expect(200);
    const resetMails = await request(app).get('/api/auth/dev/mail').expect(200);
    const resetMail = resetMails.body.messages.find((message) =>
      message.to === 'reset@example.com' && message.subject.includes('Reset'));
    expect(resetMail).toBeTruthy();
    const resetUrl = resetMail.body.match(/https?:\/\/[^\s]+/)?.[0];
    expect(resetUrl).toBeTruthy();
    const resetToken = new URLSearchParams(new URL(resetUrl).hash.replace(/^#\/auth\?/, '')).get('token');
    expect(resetToken).toBeTruthy();

    await request(app).post('/api/auth/reset-password')
      .send({ token: resetToken, password: 'Short!' })
      .expect(400);
    await request(app).post('/api/auth/reset-password')
      .send({ token: resetToken, password: 'NewPassword123!' })
      .expect(200);

    await request(app).post('/api/auth/login')
      .send({ email: 'reset@example.com', password: 'Password123!' })
      .expect(401);
    await request(app).post('/api/auth/login')
      .send({ email: 'reset@example.com', password: 'NewPassword123!' })
      .expect(200);

    await request(app).post('/api/auth/reset-password')
      .send({ token: resetToken, password: 'AnotherPassword123!' })
      .expect(400);
  });

  it('requires email verification in production before login', async () => {
    const prodDb = createDb(path.join(dir, 'prod.db'));
    const prod = buildApp({ db: prodDb, isProduction: true, seed: true });
    try {
      const signup = await request(prod).post('/api/auth/signup')
        .send({ name: 'Unverified', email: 'unverified@example.com', password: 'Password123!' })
        .expect(201);
      expect(signup.body.user.emailVerified).toBe(false);

      await request(prod).post('/api/auth/login')
        .send({ email: 'unverified@example.com', password: 'Password123!' })
        .expect(403);

      prodDb.prepare('UPDATE users SET email_verified = 1 WHERE email = ?').run('unverified@example.com');
      await request(prod).post('/api/auth/login')
        .send({ email: 'unverified@example.com', password: 'Password123!' })
        .expect(200);
    } finally {
      prodDb.close();
    }
  });

  it('rejects cross-origin unsafe API requests and sends security headers', async () => {
    const health = await request(app).get('/api/health').expect(200);
    expect(health.headers['x-content-type-options']).toBe('nosniff');
    expect(health.headers['x-frame-options']).toBe('DENY');
    expect(health.headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(health.headers['permissions-policy']).toContain('microphone=(self)');
    expect(health.headers['cross-origin-resource-policy']).toBe('same-origin');

    await request(app)
      .post('/api/auth/signup')
      .set('Origin', 'https://evil.example')
      .send({ name: 'Evil', email: 'evil@example.com', password: 'Password123!' })
      .expect(403);

    await request(app)
      .post('/api/auth/signup')
      .set('Sec-Fetch-Site', 'cross-site')
      .send({ name: 'Evil2', email: 'evil2@example.com', password: 'Password123!' })
      .expect(403);

    await request(app).post('/api/ai/tutor').send({ question: 'hi' }).expect(401);
  });

  it('rejects a deactivated learner whose session was already issued', async () => {
    const learner = request.agent(app);
    await learner.post('/api/auth/signup')
      .send({ name: 'Deactivated', email: 'deactivated@example.com', password: 'Password123!' })
      .expect(201);

    const users = await adminAgent.get('/api/admin/users').expect(200);
    const target = users.body.users.find((u) => u.email === 'deactivated@example.com');
    expect(target).toBeTruthy();
    await adminAgent.patch(`/api/admin/users/${target.id}`)
      .send({ isActive: false })
      .expect(200);

    await learner.get('/api/auth/me').expect(401);
  });

  it('sanitizes progress writes and requires auth', async () => {
    await request(app).get('/api/progress').expect(401);
    await agent.post('/api/auth/signup')
      .send({ name: 'Learner Three', email: 'learner-three@example.com', password: 'Password123!' })
      .expect(201);
    const put = await agent.put('/api/progress')
      .send({
        xp: 1000,
        completedLessons: ['a', 'a', 'b'],
        completedQuizzes: ['q1'],
        puzzleStars: { x: 3 },
        unlockedBadges: ['first-spin', 'first-spin'],
      })
      .expect(200);
    expect(put.body.progress.completedLessons).toEqual([]);
    expect(put.body.progress.completedQuizzes).toEqual([]);
    expect(put.body.progress.puzzleStars).toEqual({});
    expect(put.body.progress.unlockedBadges).toEqual(['first-spin']);
    expect(put.body.progress.xp).toBe(0);
  });

  it('recomputes XP and rejects unenrolled or unquizzed lesson completion', async () => {
    const learner = request.agent(app);
    await learner.post('/api/auth/signup')
      .send({ name: 'Progress Learner', email: 'progress@example.com', password: 'Password123!' })
      .expect(201);

    const detail = await request(app).get('/api/courses/foundations').expect(200);
    const lesson = detail.body.modules[0].lessons[0];
    expect(lesson.id).toBeTruthy();

    const forged = await learner.put('/api/progress')
      .send({ xp: 999999, completedLessons: [lesson.id], completedQuizzes: [], puzzleStars: {}, unlockedBadges: [] })
      .expect(200);
    expect(forged.body.progress.completedLessons).toEqual([]);
    expect(forged.body.progress.xp).toBe(0);

    await learner.get(`/api/lessons/${lesson.id}/quiz`).expect(403);

    await learner.post('/api/enrollments').send({ courseId: 'foundations' }).expect(201);
    await completeLesson(learner, lesson.id);

    const valid = await learner.put('/api/progress')
      .send({ xp: 123456, completedLessons: [lesson.id], completedQuizzes: [], puzzleStars: {}, unlockedBadges: [] })
      .expect(200);
    expect(valid.body.progress.completedLessons).toEqual([lesson.id]);
    expect(valid.body.progress.xp).toBe(lesson.xp);
  });
});
