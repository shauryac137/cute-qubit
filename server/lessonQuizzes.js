import { LESSON_QUIZ_BANK } from './lessonQuizBank.js';

/**
 * Lesson quizzes are server-owned so learners cannot self-report a passing
 * answer. Each entry has two multiple-choice questions; the API returns the
 * questions without correct indices and grades submissions server-side.
 */
const EXISTING_LESSON_QUIZZES = {
  'foundations-1-1': {
    quizId: 'lesson-foundations-1-1',
    questions: [
      {
        id: 'fq1',
        question: 'A classical bit can hold what values?',
        options: ['Only 0', 'Only 1', '0 or 1', 'Both 0 and 1 at the same time'],
        correctIndex: 2,
        explanation: 'A classical bit is one definite value, 0 or 1.',
      },
      {
        id: 'fq2',
        question: 'What does a qubit state vector describe?',
        options: ['A hidden clock time', 'Probabilities for measurement outcomes and phases', 'A physical wire', 'A classical file'],
        correctIndex: 1,
        explanation: 'The state vector encodes amplitudes; squared magnitudes give measurement probabilities and phases matter for interference.',
      },
    ],
  },
  'foundations-1-2': {
    quizId: 'lesson-foundations-1-2',
    questions: [
      {
        id: 'mq1',
        question: 'When you measure a qubit, how many classical outcomes do you get?',
        options: ['Exactly one', 'Two at once', 'None', 'A continuous range'],
        correctIndex: 0,
        explanation: 'Measurement produces one observed outcome, 0 or 1, with probabilities from the squared amplitudes.',
      },
      {
        id: 'mq2',
        question: 'If amplitudes are (1/√2, i/√2), what is the probability of measuring 1?',
        options: ['0%', '25%', '50%', '100%'],
        correctIndex: 2,
        explanation: '|i/√2|² = 1/2, so the probability is 50%.',
      },
    ],
  },
  'gates-1-1': {
    quizId: 'lesson-gates-1-1',
    questions: [
      {
        id: 'gg1',
        question: 'What does the Hadamard gate do to |0⟩?',
        options: ['Turns it into |1⟩', 'Puts it into an equal superposition', 'Measures it', 'Entangles it with another qubit'],
        correctIndex: 1,
        explanation: 'H|0⟩ = (|0⟩ + |1⟩)/√2, an equal superposition.',
      },
      {
        id: 'gg2',
        question: 'Why can a gate change a qubit even when a single measurement still looks random?',
        options: ['It changes hidden phases that affect later interference', 'It creates more qubits', 'It deletes the state', 'Measurement always reveals phases directly'],
        correctIndex: 0,
        explanation: 'Phase gates such as Z change relative phases; they can leave 50/50 probabilities unchanged until interference reveals the difference.',
      },
    ],
  },
};

export const LESSON_QUIZZES = { ...EXISTING_LESSON_QUIZZES, ...LESSON_QUIZ_BANK };

export function getLessonQuiz(lessonId) {
  return LESSON_QUIZZES[lessonId] ?? null;
}