import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const db = new DatabaseSync(path.join(root, 'server/data/app.db'));
const curriculum = JSON.parse(fs.readFileSync(path.join(root, 'server/curriculum.json'), 'utf8'));
const now = new Date().toISOString();
const insertCourse = db.prepare(`
  INSERT OR IGNORE INTO courses (id, slug, title, description, level, topic, icon, tint, xp_reward, prerequisite_course_ids, published, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
`);
const updatePrereqs = db.prepare(`UPDATE courses SET prerequisite_course_ids = ? WHERE id = ?`);
const insertModule = db.prepare(`
  INSERT OR IGNORE INTO modules (id, course_id, title, description, order_index)
  VALUES (?, ?, ?, ?, ?)
`);
const insertLesson = db.prepare(`
  INSERT OR IGNORE INTO lessons
    (id, module_id, course_id, title, summary, body, exercise, lab_id, xp, order_index, published)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
`);

let addedCourses = 0;
let addedLessons = 0;

db.exec('BEGIN');
try {
  for (const course of curriculum.courses) {
    const before = db.prepare('SELECT id FROM courses WHERE id = ?').get(course.id);
    insertCourse.run(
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
    if (!before) addedCourses += 1;
    updatePrereqs.run(JSON.stringify(course.prerequisiteCourseIds ?? []), course.id);

    course.modules.forEach((mod, moduleIndex) => {
      insertModule.run(mod.id, course.id, mod.title, mod.description ?? '', mod.orderIndex ?? moduleIndex);
      mod.lessons.forEach((lesson, lessonIndex) => {
        insertLesson.run(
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
        addedLessons += 1;
      });
    });
  }
  db.exec('COMMIT');
} catch (error) {
  db.exec('ROLLBACK');
  throw error;
}

console.log(`courses added: ${addedCourses}; lesson rows processed: ${addedLessons}`);
db.close();