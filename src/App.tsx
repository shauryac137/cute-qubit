import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import {
  Award,
  BookOpen,
  Code2,
  Compass,
  Cpu,
  Home,
  Link2,
  MessageSquare,
    Microscope,
    Moon,
    Newspaper,
      Search,
    Settings,
    ShieldAlert,
    ShieldCheck,
    Sparkles,
    Sun,
    Trophy,
    GraduationCap,
    LogIn,
    LogOut,
  } from 'lucide-react';
import { AlgorithmsView } from './components/AlgorithmsView';
import { AdminView } from './components/AdminView';
import { AuthView } from './components/AuthView';
import { AssistantWidget } from './components/AssistantWidget';
import { BlochSphere } from './components/BlochSphere';
import { ChallengesView } from './components/ChallengesView';
import { CodeLabView } from './components/CodeLabView';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { CourseBookView } from './components/CourseBookView';
import { CircuitCanvas } from './components/CircuitCanvas';
import { CoursesView } from './components/CoursesView';
import { EntanglementPlayground } from './components/EntanglementPlayground';
import { GlossaryTutorView } from './components/GlossaryTutorView';
import { GuestLock } from './components/GuestLock';
import { HomeDashboard, type PageId } from './components/HomeDashboard';
import { LandingHero } from './components/LandingHero';
import { NoiseSimulator } from './components/NoiseSimulator';
import { NewsView } from './components/NewsView';
import { ProbabilityChart } from './components/ProbabilityChart';
import { ProgressBar } from './components/ProgressBar';
import { ProgressView } from './components/ProgressView';
import { QuantumComputerView } from './components/QuantumComputerView';
import { QubiMascot } from './components/QubiMascot';
import { SettingsView } from './components/SettingsView';
import { SectionDetails } from './components/SectionDetails';
import { SiteFooter } from './components/SiteFooter';
import { SitePolicyPage } from './components/SitePolicyPages';
import { t } from './data/i18n';
import { api, type CourseSummary, type Enrollment, type LessonCompleteResponse, type MeResponse, type User } from './lib/api';
import {
  getDefaultProgress,
  getLevelInfo,
  loadProgress,
  saveProgress,
  type UserProgress,
} from './data/progress';
import {
  simulateCircuit,
  stepThroughCircuit,
  type CircuitOp,
} from './quantum/simulator';

const ScrollLessons = lazy(() =>
  import('./components/ScrollLessons').then((module) => ({ default: module.ScrollLessons })),
);

const LAB_PRESETS: Record<string, { label: string; qubits: number; ops: CircuitOp[] }> = {
  bell: {
    label: 'Bell Pair',
    qubits: 2,
    ops: [
      { id: 'bp1', gate: 'H', target: 0, step: 0 },
      { id: 'bp2', gate: 'CNOT', control: 0, target: 1, step: 1 },
    ],
  },
  interference: {
    label: 'Interference (H-Z-H)',
    qubits: 1,
    ops: [
      { id: 'in1', gate: 'H', target: 0, step: 0 },
      { id: 'in2', gate: 'Z', target: 0, step: 1 },
      { id: 'in3', gate: 'H', target: 0, step: 2 },
    ],
  },
  ghz: {
    label: '3-Qubit GHZ',
    qubits: 3,
    ops: [
      { id: 'gh1', gate: 'H', target: 0, step: 0 },
      { id: 'gh2', gate: 'CNOT', control: 0, target: 1, step: 1 },
      { id: 'gh3', gate: 'CNOT', control: 1, target: 2, step: 2 },
    ],
  },
};

const PAGE_IDS = [
  'home',
  'courses',
  'auth',
  'admin',
  'learn',
    'quantum-computer',
    'bloch',
  'circuit',
  'entanglement',
  'algorithms',
  'codelab',
  'challenges',
  'noise',
    'news',
    'progress',
  'glossary',
  'settings',
  'privacy',
  'terms',
  'not-found',
] as const satisfies readonly PageId[];

const CLEAN_ROUTE_PATHS: Partial<Record<PageId, string>> = {
  privacy: '/privacy-policy',
  terms: '/terms-and-conditions',
  'quantum-computer': '/quantum-computer',
  'not-found': '/404',
};

const PAGE_SEO: Partial<Record<PageId, { title: string; description: string; path: string }>> = {
  home: {
    title: 'Cute Qubit — Quantum computing, made friendly.',
    description: 'Learn quantum computing by building qubits, circuits, and entangled states in a free, interactive browser playground.',
    path: '/',
  },
  courses: {
    title: 'Quantum Courses | Cute Qubit',
    description: 'Explore beginner-to-advanced quantum computing courses, interactive lessons, quizzes, and hands-on circuit labs.',
    path: '/',
  },
  learn: {
      title: 'Interactive Quantum Lessons | Cute Qubit',
      description: 'Learn superposition, entanglement, interference, and measurement through interactive quantum lessons.',
      path: '/',
    },
    'quantum-computer': {
      title: 'Inside a Quantum Computer: Cryostat to Qubit | Cute Qubit',
      description: 'Zoom from a real quantum computer system into its cryostat, dilution refrigerator, processor chip, and qubit, with a classical-computer analogy for every part. Then explore Microsoft Majorana 1 and Majorana 2.',
      path: '/quantum-computer',
    },
  bloch: {
    title: 'Bloch Sphere Explorer | Cute Qubit',
    description: 'Explore qubit states, rotations, and quantum gates with an interactive 3D Bloch sphere.',
    path: '/',
  },
  circuit: {
    title: 'Quantum Circuit Lab | Cute Qubit',
    description: 'Build and simulate quantum circuits with gates, measurements, and step-by-step circuit execution.',
    path: '/',
  },
  entanglement: {
    title: 'Quantum Entanglement Playground | Cute Qubit',
    description: 'Experiment with Bell pairs, measurements, and correlations in an interactive quantum entanglement lab.',
    path: '/',
  },
  algorithms: {
    title: 'Quantum Algorithms | Cute Qubit',
    description: 'Explore Grover search, Deutsch-Jozsa, Shor factoring, and other quantum algorithms through interactive demos.',
    path: '/',
  },
  codelab: {
    title: 'Qiskit Code Lab | Cute Qubit',
    description: 'Edit and run Qiskit-style quantum circuits in your browser with a local simulator.',
    path: '/',
  },
  challenges: {
    title: 'Quantum Challenges | Cute Qubit',
    description: 'Practice quantum computing with guided quizzes and interactive circuit puzzles.',
    path: '/',
  },
  noise: {
    title: 'Quantum Noise and Error Correction | Cute Qubit',
    description: 'See how quantum noise affects circuits and explore a simple quantum error-correction code.',
    path: '/',
  },
  glossary: {
    title: 'Quantum Glossary and Tutor | Cute Qubit',
    description: 'Look up quantum computing terms and ask Qubi for explanations about quantum circuits and concepts.',
    path: '/',
  },
  auth: {
    title: 'Sign In or Create an Account | Cute Qubit',
    description: 'Sign in or create a Cute Qubit account to save quantum lessons, course progress, and achievements.',
    path: '/',
  },
  admin: {
    title: 'Site Administration | Cute Qubit',
    description: 'Manage Cute Qubit courses, lessons, users, and site settings.',
    path: '/',
  },
  news: {
    title: 'Quantum News | Cute Qubit',
    description: 'Browse selected quantum computing news and research updates in Cute Qubit.',
    path: '/',
  },
  progress: {
    title: 'Learning Progress | Cute Qubit',
    description: 'Review quantum course progress, completed lessons, points, and learning streaks.',
    path: '/',
  },
  settings: {
    title: 'Settings | Cute Qubit',
    description: 'Adjust Cute Qubit display, motion, and language preferences.',
    path: '/',
  },
  privacy: {
    title: 'Privacy Policy | Cute Qubit',
    description: 'Read how the Cute Qubit learning prototype handles account data, learning progress, browser storage, and optional analytics.',
    path: '/privacy-policy',
  },
  terms: {
    title: 'Terms and Conditions | Cute Qubit',
    description: 'Review the draft terms for using Cute Qubit, an educational quantum computing hackathon prototype.',
    path: '/terms-and-conditions',
  },
  'not-found': {
    title: 'Page Not Found | Cute Qubit',
    description: 'The page you requested could not be found. Return to Cute Qubit to continue learning quantum computing.',
    path: '/404',
  },
};

const THEME_KEY = 'cute_qubit_theme';
const LAB_KEY = 'cute_qubit_lab_v1';
const GATE_TYPES = new Set<CircuitOp['gate']>([
  'H', 'X', 'Y', 'Z', 'S', 'T', 'RX', 'RY', 'RZ', 'CNOT', 'CZ', 'SWAP', 'MEASURE',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidCircuitOp(op: unknown, numQubits: number): op is CircuitOp {
  if (!isRecord(op)) return false;
  const target = op.target;
  const control = op.control;
  if (
    typeof op.gate !== 'string' ||
    !GATE_TYPES.has(op.gate as CircuitOp['gate']) ||
    typeof op.id !== 'string' ||
    typeof op.step !== 'number' ||
        !Number.isInteger(op.step) ||
        op.step < 0 ||
        typeof target !== 'number' ||
    !Number.isInteger(target) ||
    target < 0 ||
    target >= numQubits
  ) {
      return false;
    }
    if (
      (op.gate === 'RX' || op.gate === 'RY' || op.gate === 'RZ') &&
      op.angle !== undefined &&
      (typeof op.angle !== 'number' || !Number.isFinite(op.angle))
    ) {
      return false;
    }
    if (op.gate === 'CNOT' || op.gate === 'CZ' || op.gate === 'SWAP') {
    return (
      typeof control === 'number' &&
      Number.isInteger(control) &&
      control >= 0 &&
      control < numQubits &&
      control !== target
    );
  }
  return true;
}

function readHashRoute(): { inLanding: boolean; page: PageId } {
  const raw = window.location.hash.replace(/^#\/?/, '').replace(/\/+$/, '');
  if (!raw || raw === '/') {
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    if (path === '/' || path === '/index.html') return { inLanding: true, page: 'home' };
    if (path === '/privacy-policy') return { inLanding: false, page: 'privacy' };
    if (path === '/terms-and-conditions') return { inLanding: false, page: 'terms' };
        if (path === '/quantum-computer') return { inLanding: false, page: 'quantum-computer' };
        if (path === '/404') return { inLanding: false, page: 'not-found' };
    return { inLanding: false, page: 'not-found' };
  }
  const page = raw.split('?')[0] as PageId;
  if (!PAGE_IDS.includes(page)) return { inLanding: false, page: 'not-found' };
  return { inLanding: false, page };
}

function loadLabState(): {
  labQubits: number;
  labOps: CircuitOp[];
  stepMode: boolean;
  stepIdx: number;
} {
  const fallback = {
    labQubits: 2,
    labOps: LAB_PRESETS.bell.ops,
    stepMode: false,
    stepIdx: 0,
  };
  try {
    const raw = window.localStorage.getItem(LAB_KEY);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return fallback;
    const requestedQubits = Number(parsed.labQubits);
    const labQubits =
      Number.isInteger(requestedQubits) && requestedQubits >= 1 && requestedQubits <= 4
        ? requestedQubits
        : 2;
    const labOps = Array.isArray(parsed.labOps)
      ? parsed.labOps.filter((op): op is CircuitOp => isValidCircuitOp(op, labQubits))
      : fallback.labOps;
    return {
      labQubits,
      labOps,
      stepMode: parsed.stepMode === true,
      stepIdx:
        typeof parsed.stepIdx === 'number' && Number.isInteger(parsed.stepIdx)
          ? Math.max(0, parsed.stepIdx)
          : 0,
    };
  } catch {
    return fallback;
  }
}

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state: { hasError: boolean } = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#06040C] text-violet-100 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <h1 className="text-2xl font-black">Something went wrong</h1>
          <p className="text-sm text-slate-300 max-w-md">
            Your saved progress is intact. Reload the app, or reset progress from Settings if the
            problem persists.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-full bg-violet-400 px-4 py-2 text-xs font-black text-[#06040C]"
          >
            Reload app
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function mergeServerProgress(
  progress: UserProgress,
  stats: { currentStreak: number; longestStreak: number; lastActiveDate: string | null },
): UserProgress {
  const defaults = getDefaultProgress();
  return {
    ...defaults,
    ...progress,
    xp: Number.isFinite(Number(progress.xp)) ? Math.max(0, Math.floor(Number(progress.xp))) : defaults.xp,
    streakDays: stats.currentStreak,
    lastVisitDate: defaults.lastVisitDate,
  };
}

export function App() {
  const [booting, setBooting] = useState(true);
  const [initialRoute] = useState(readHashRoute);
  const [initialLab] = useState(loadLabState);
  const [inLanding, setInLanding] = useState(initialRoute.inLanding);
  const [page, setPage] = useState<PageId>(initialRoute.page);
  const [theme, setTheme] = useState<'sage' | 'dark'>(() => {
    try {
      return window.localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'sage';
    } catch {
      return 'sage';
    }
  });
  const lang = 'en';
    const [searchQuery, setSearchQuery] = useState('');
    const [guestProgress] = useState<UserProgress>(() => loadProgress());
    const [progress, setProgress] = useState<UserProgress>(guestProgress);
    const [user, setUser] = useState<User | null>(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
    const [catalog, setCatalog] = useState<CourseSummary[]>([]);
    const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
    const [courseBookCourseId, setCourseBookCourseId] = useState<string | null>(null);
          const [pendingCourseId, setPendingCourseId] = useState<string | null>(null);
          const authParams = new URLSearchParams(typeof window === 'undefined' ? '' : (window.location.hash.split('?')[1] ?? ''));
          const initialTokenMode = authParams.get('mode');
          const initialToken = initialTokenMode === 'reset' || initialTokenMode === 'verify' ? authParams.get('token') : null;
          const [authMode, setAuthMode] = useState<'login' | 'signup'>(initialTokenMode === 'signup' ? 'signup' : 'login');
          const [authToken, setAuthToken] = useState<string | null>(initialToken);
          const [authTokenMode, setAuthTokenMode] = useState<'reset' | 'verify' | null>(
            initialTokenMode === 'reset' || initialTokenMode === 'verify' ? initialTokenMode : null,
          );
    const [storageError, setStorageError] = useState(false);
    const mountedHash = useRef(false);
    const syncingFromHistory = useRef(false);

    // Shared Circuit Lab state (also inspected by AI Tutor, Noise Simulator, and Algorithms "See it as a circuit")
    const [labQubits, setLabQubits] = useState(initialLab.labQubits);
    const [labOps, setLabOps] = useState<CircuitOp[]>(initialLab.labOps);
    const [stepMode, setStepMode] = useState(initialLab.stepMode);
    const [stepIdx, setStepIdx] = useState(initialLab.stepIdx);

    // Brief cozy loading screen on mount
        useEffect(() => {
          const timer = window.setTimeout(() => setBooting(false), 450);
          return () => window.clearTimeout(timer);
        }, []);

        // Load the public catalog so course browsing works even before a session is known.
        useEffect(() => {
          let cancelled = false;
          api.catalog()
            .then((data) => {
              if (!cancelled) setCatalog(data.courses);
            })
            .catch(() => {
              if (!cancelled) setCatalog([]);
            });
          return () => {
            cancelled = true;
          };
        }, []);

        // Restore the session on mount. The app still runs locally as a guest if the
        // API is unavailable, so a down server never locks the learner out.
        useEffect(() => {
          let cancelled = false;
          api.me()
            .then((data) => {
              if (cancelled) return;
              setUser(data.user);
              setProgress(mergeServerProgress(data.progress, data.stats));
              setEnrollments(data.enrollments);
            })
            .catch(() => {
              if (!cancelled) setUser(null);
            })
            .finally(() => {
              if (!cancelled) setAuthLoading(false);
            });
          return () => {
            cancelled = true;
          };
        }, []);

        // A signed-in visitor who lands on the marketing page should enter the app.
        useEffect(() => {
          if (!authLoading && user && inLanding) {
            setInLanding(false);
            setPage('home');
          }
        }, [authLoading, user, inLanding]);

    // Sync theme attribute to <html>
    useEffect(() => {
      document.documentElement.setAttribute('data-theme', theme);
      document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute(
        'content',
        theme === 'dark' ? '#090a0f' : '#dff5ef',
      );
    }, [theme]);

    // Persist theme; the UI is always English.
    useEffect(() => {
      try {
        window.localStorage.setItem(THEME_KEY, theme);
      } catch {
        // Storage can be unavailable (private mode/quota); the current session still works.
      }
    }, [theme]);


    // Persist progress and surface storage failures instead of silently dropping them.
    useEffect(() => {
      setStorageError(!saveProgress(progress));
    }, [progress]);

    // Persist the Circuit Lab so reloads/resume can restore the user's work.
    useEffect(() => {
      try {
        window.localStorage.setItem(
          LAB_KEY,
          JSON.stringify({ labQubits, labOps, stepMode, stepIdx }),
        );
      } catch {
        // Lab autosave is best-effort; progress storage has its own error state.
      }
    }, [labQubits, labOps, stepMode, stepIdx]);

    // Keep the hash in sync with the current route; initial mount uses the URL as-is.
    useEffect(() => {
      if (!mountedHash.current) {
        mountedHash.current = true;
        return;
      }
      if (syncingFromHistory.current) {
        syncingFromHistory.current = false;
        return;
      }
      const destination = inLanding ? '/#/' : CLEAN_ROUTE_PATHS[page] ?? `/#/${page}`;
      window.history.pushState(null, '', destination);
    }, [inLanding, page]);

    // Back/Forward and manual hash edits restore the matching page.
    useEffect(() => {
      const syncRoute = () => {
        syncingFromHistory.current = true;
        const route = readHashRoute();
        setInLanding(route.inLanding);
        setPage(route.page);
        // If the destination matches the current page (e.g. Back to where we are),
        // React may not re-run the route effect; clear the guard so the next
        // navigation is still recorded in history.
        window.setTimeout(() => {
          syncingFromHistory.current = false;
        }, 0);
      };
      window.addEventListener('popstate', syncRoute);
      window.addEventListener('hashchange', syncRoute);
      return () => {
        window.removeEventListener('popstate', syncRoute);
        window.removeEventListener('hashchange', syncRoute);
      };
    }, []);

  const grantBadge = (prev: UserProgress, badgeId: string): string[] =>
      prev.unlockedBadges.includes(badgeId) ? prev.unlockedBadges : [...prev.unlockedBadges, badgeId];

    // Keep the local UI authoritative immediately, then mirror the change to the
    // signed-in account. Guest mode simply keeps the local progress.
    const applyLocalProgress = (updater: (prev: UserProgress) => UserProgress) => {
      const next = updater(progress);
      setProgress(next);
      if (user) {
        api.updateProgress(next)
          .then(({ progress: serverProgress, stats }) => setProgress(mergeServerProgress(serverProgress, stats)))
          .catch(() => {
            // The local progress stays usable if the server is briefly unreachable.
          });
      }
    };

    const handleCompleteLesson = (lessonId: string) => {
      applyLocalProgress((prev) => {
        if (prev.completedLessons.includes(lessonId)) return prev;
        return {
          ...prev,
          xp: prev.xp + 40,
          completedLessons: [...prev.completedLessons, lessonId],
          unlockedBadges: grantBadge(prev, 'first-spin'),
        };
      });
    };

    const handleBlochInteract = () => {
      applyLocalProgress((prev) => {
        if (prev.unlockedBadges.includes('bloch-pilot')) return prev;
        return {
          ...prev,
          xp: prev.xp + 25,
          unlockedBadges: grantBadge(prev, 'bloch-pilot'),
        };
      });
    };

    const handleEntangleBadge = () => {
      applyLocalProgress((prev) => {
        if (prev.unlockedBadges.includes('entangler')) return prev;
        return {
          ...prev,
          xp: prev.xp + 30,
          unlockedBadges: grantBadge(prev, 'entangler'),
        };
      });
    };

    const handleNoiseBadge = () => {
      applyLocalProgress((prev) => {
        if (prev.unlockedBadges.includes('noise-buster')) return prev;
        return {
          ...prev,
          xp: prev.xp + 25,
          unlockedBadges: grantBadge(prev, 'noise-buster'),
        };
      });
    };

    const labPracticeRef = useRef<Set<string>>(new Set());
    const handleLabPractice = (lessonId: string) => {
      if (labPracticeRef.current.has(lessonId)) return;
      labPracticeRef.current.add(lessonId);
      applyLocalProgress((prev) => ({
        ...prev,
        xp: prev.xp + 25,
        unlockedBadges: grantBadge(prev, 'lab-pilot'),
      }));
    };

    const handleQuizPassed = (quizId: string, xp: number) => {
      applyLocalProgress((prev) => {
        if (prev.completedQuizzes.includes(quizId)) return prev;
        const nextQuizzes = [...prev.completedQuizzes, quizId];
        let badges = prev.unlockedBadges;
        if (nextQuizzes.length >= 3 && !badges.includes('quiz-whiz')) {
          badges = [...badges, 'quiz-whiz'];
        }
        return {
          ...prev,
          xp: prev.xp + xp,
          completedQuizzes: nextQuizzes,
          unlockedBadges: badges,
        };
      });
    };

    const handlePuzzleSolved = (puzzleId: string, stars: number, xp: number) => {
      applyLocalProgress((prev) => {
        const oldStars = prev.puzzleStars[puzzleId] ?? 0;
        const firstTime = oldStars === 0;
        const bestStars = Math.max(oldStars, stars);
        let badges = prev.unlockedBadges;
        if (bestStars === 3 && !badges.includes('puzzle-master')) {
          badges = [...badges, 'puzzle-master'];
        }
        return {
          ...prev,
          xp: prev.xp + (firstTime ? xp : 0),
          puzzleStars: { ...prev.puzzleStars, [puzzleId]: bestStars },
          unlockedBadges: badges,
        };
      });
    };

  // Circuit Lab simulation + Step-Through snapshots
  const snapshots = useMemo(() => stepThroughCircuit(labQubits, labOps), [labQubits, labOps]);
  const safeStepIdx = Math.min(stepIdx, snapshots.length - 1);
  const currentLabState = useMemo(
    () => (stepMode ? snapshots[safeStepIdx].state : simulateCircuit(labQubits, labOps)),
    [stepMode, snapshots, safeStepIdx, labQubits, labOps],
  );

  const navItems: { id: PageId; label: string; shortLabel: string; icon: React.ReactNode }[] = [
        { id: 'home', label: t(lang, 'navHome'), shortLabel: t(lang, 'navHome'), icon: <Home size={17} /> },
        { id: 'courses', label: t(lang, 'navCourses'), shortLabel: t(lang, 'navCourses'), icon: <GraduationCap size={17} /> },
        { id: 'learn', label: t(lang, 'navLearn'), shortLabel: t(lang, 'navLearn'), icon: <BookOpen size={17} /> },
      { id: 'quantum-computer', label: 'Quantum Computer', shortLabel: 'Inside', icon: <Microscope size={17} /> },
      { id: 'bloch', label: t(lang, 'navBloch'), shortLabel: t(lang, 'navBlochShort'), icon: <Compass size={17} /> },
      { id: 'circuit', label: t(lang, 'navCircuit'), shortLabel: t(lang, 'navCircuitShort'), icon: <Cpu size={17} /> },
      { id: 'entanglement', label: t(lang, 'navEntanglement'), shortLabel: t(lang, 'navEntanglement'), icon: <Link2 size={17} /> },
      { id: 'algorithms', label: t(lang, 'navAlgorithms'), shortLabel: t(lang, 'navAlgorithms'), icon: <Sparkles size={17} /> },
      { id: 'codelab', label: t(lang, 'navCodeLab'), shortLabel: t(lang, 'navCodeLabShort'), icon: <Code2 size={17} /> },
      { id: 'challenges', label: t(lang, 'navChallenges'), shortLabel: t(lang, 'navChallenges'), icon: <Trophy size={17} /> },
      { id: 'noise', label: t(lang, 'navNoise'), shortLabel: t(lang, 'navNoiseShort'), icon: <ShieldAlert size={17} /> },
            { id: 'news', label: 'News', shortLabel: 'News', icon: <Newspaper size={17} /> },
            { id: 'progress', label: t(lang, 'navProgress'), shortLabel: t(lang, 'navProgress'), icon: <Award size={17} /> },
      { id: 'glossary', label: t(lang, 'navGlossary'), shortLabel: t(lang, 'navGlossaryShort'), icon: <MessageSquare size={17} /> },
      { id: 'settings', label: t(lang, 'navSettings'), shortLabel: t(lang, 'navSettings'), icon: <Settings size={17} /> },
          ...(user?.role === 'admin'
            ? [{ id: 'admin' as PageId, label: t(lang, 'navAdmin'), shortLabel: t(lang, 'navAdmin'), icon: <ShieldCheck size={17} /> }]
            : []),
        ];

    const pageTitle = page === 'privacy'
      ? 'Privacy Policy'
      : page === 'terms'
        ? 'Terms and Conditions'
        : page === 'not-found'
          ? 'Page not found'
          : navItems.find((item) => item.id === page)?.label ?? t(lang, 'brandName');

    useEffect(() => {
      const seo = inLanding
        ? PAGE_SEO.home!
        : PAGE_SEO[page] ?? {
            title: `${pageTitle} | Cute Qubit`,
            description: 'Explore quantum computing through interactive lessons, simulations, and hands-on labs with Cute Qubit.',
            path: '/',
          };
      document.title = seo.title;
      document.querySelector<HTMLMetaElement>('meta[name="description"]')?.setAttribute('content', seo.description);
      document.querySelector<HTMLMetaElement>('meta[property="og:title"]')?.setAttribute('content', seo.title);
      document.querySelector<HTMLMetaElement>('meta[property="og:description"]')?.setAttribute('content', seo.description);
      document.querySelector<HTMLMetaElement>('meta[property="og:url"]')?.setAttribute('content', `${window.location.origin}${seo.path}`);
      document.querySelector<HTMLMetaElement>('meta[name="twitter:title"]')?.setAttribute('content', seo.title);
      document.querySelector<HTMLMetaElement>('meta[name="twitter:description"]')?.setAttribute('content', seo.description);
      document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.setAttribute('href', `${window.location.origin}${seo.path}`);
    }, [inLanding, page, pageTitle]);

    const handleSearchSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const q = searchQuery.trim().toLowerCase();
            if (!q) return;
            if (q.includes('home') || q.includes('dashboard')) setPage('home');
                  else if (q.includes('admin')) setPage('admin');
                  else if (q.includes('course')) setPage('courses');
                  else if (q.includes('learn') || q.includes('lesson')) setPage('learn');
            else if (q.includes('bloch')) setPage('bloch');
            else if (q.includes('circuit')) setPage('circuit');
            else if (q.includes('entangl') || q.includes('bell')) setPage('entanglement');
            else if (q.includes('qiskit') || q.includes('code lab')) setPage('codelab');
            else if (q.includes('grover') || q.includes('shor') || q.includes('deutsch') || q.includes('algo')) setPage('algorithms');
            else if (q.includes('noise') || q.includes('error')) setPage('noise');
                        else if (q.includes('news') || q.includes('headline')) setPage('news');
                        else if (q.includes('quiz') || q.includes('puzzle') || q.includes('challenge')) setPage('challenges');
            else if (q.includes('progress') || q.includes('streak') || q.includes('badge')) setPage('progress');
            else if (q.includes('settings') || q.includes('preference') || q.includes('theme')) setPage('settings');
            else if (q.includes('glossary') || q.includes('term') || q.includes('tutor') || q.includes('dictionary')) setPage('glossary');
            else if (q.includes('superposition') || q.includes('interference') || q.includes('measure')) setPage('learn');
                        else if (q.includes('quantum computer') || q.includes('cryostat') || q.includes('majorana') || q.includes('inside quantum')) setPage('quantum-computer');
                        else setPage('glossary');
    };

  const handleAuthenticated = (data: MeResponse) => {
    setUser(data.user);
    setProgress(mergeServerProgress(data.progress, data.stats));
    setEnrollments(data.enrollments);
    setInLanding(false);
    if (pendingCourseId) {
      setSelectedCourseId(pendingCourseId);
      setPage('courses');
      api.enroll(pendingCourseId)
        .then(() => api.progress())
        .then((result) => {
          setProgress(mergeServerProgress(result.progress, result.stats));
          setEnrollments(result.enrollments);
        })
        .catch(() => undefined)
        .finally(() => setPendingCourseId(null));
    } else {
          setPendingCourseId(null);
          setPage('courses');
        }
  };

  const handleEnroll = async (courseId: string) => {
      if (!user) {
        setPendingCourseId(courseId);
        setPage('auth');
        return;
      }
      await api.enroll(courseId);
      const result = await api.progress();
      setProgress(mergeServerProgress(result.progress, result.stats));
      setEnrollments(result.enrollments);
    };

    const openCourseFromAssistant = (courseId: string) => {
        setInLanding(false);
        setSelectedCourseId(courseId);
        setCourseBookCourseId(courseId);
        setPage('courses');
      };

      const handleAssistantNavigate = (next: PageId) => {
        setInLanding(false);
        setPage(next);
      };

    const assistantPage: PageId = inLanding ? 'home' : page;
    const assistantPageTitle = inLanding ? 'Welcome to Cute Qubit' : pageTitle;
    const assistantElement = (
      <AssistantWidget
        page={assistantPage}
        pageTitle={assistantPageTitle}
        catalog={catalog}
        onNavigate={handleAssistantNavigate}
              onOpenCourse={openCourseFromAssistant}
        labQubits={labQubits}
        labOps={labOps}
      />
    );

  const handleLessonComplete = (data: LessonCompleteResponse) => {
    setProgress(mergeServerProgress(data.progress, data.stats));
    setEnrollments(data.enrollments);
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // Clear the local session even if the request failed; the next visit will
      // attempt the server session again.
    }
    setUser(null);
    setEnrollments([]);
    setProgress(guestProgress);
    setSelectedCourseId(null);
        setCourseBookCourseId(null);
        setPendingCourseId(null);
    setPage('home');
    setInLanding(false);
  };

  const resetLocalProgress = () => {
    applyLocalProgress((prev) => ({
      ...getDefaultProgress(),
      reducedMotionOverride: prev.reducedMotionOverride,
    }));
  };

  const lvl = getLevelInfo(progress.xp);
  const levelTitle = lvl.title;

  if (booting || authLoading) {
    return (
      <div className="min-h-screen bg-[#06040C] text-violet-300 flex flex-col items-center justify-center gap-4">
        <QubiMascot mood="loading" size={110} className="qubi-float" />
        <p className="font-display font-extrabold text-lg violet-text">
          Warming up Cute Qubit...
        </p>
      </div>
          );
        }

        if (page === 'auth') {
                  return (
                    <ErrorBoundary>
                      <>
                        <AuthView
                          lang={lang}
                          mode={authMode}
                          onModeChange={setAuthMode}
                          onAuthenticated={handleAuthenticated}
                          onBack={() => {
                            setInLanding(false);
                            setPage('home');
                          }}
                          onDone={() => {
                            setAuthToken(null);
                            setAuthTokenMode(null);
                            setAuthMode('login');
                            if (typeof window !== 'undefined') window.location.hash = '#/auth';
                          }}
                          token={authToken}
                          tokenMode={authTokenMode}
                        />
                        <div className="mx-auto w-full max-w-5xl px-5 pb-6">
                          <SiteFooter />
                        </div>
                        {assistantElement}
                        <CookieConsentBanner />
                      </>
                    </ErrorBoundary>
                  );
                }

        return (
            <ErrorBoundary>
        <MotionConfig reducedMotion={progress.reducedMotionOverride ? 'always' : 'user'}>
          <div className={progress.reducedMotionOverride ? 'reduced-motion' : ''}>
            {storageError && (
              <div
                role="alert"
                className="bg-rose-500/15 border-b border-rose-500/40 px-4 py-2 text-center text-xs font-semibold text-rose-200"
              >
                Progress could not be saved in this browser (storage is full or blocked).
                Your changes are active for this session.
              </div>
            )}
            {inLanding ? (
                      <>
                        <LandingHero
                                  lang={lang}
                                  onStart={() => {
                                    setInLanding(false);
                                    setPage('courses');
                                  }}
                                  onSignIn={() => {
                                    setInLanding(false);
                                    setPage('auth');
                                  }}
                                />
                        {assistantElement}
                        <CookieConsentBanner />
                      </>
                    ) : (
          <div className="min-h-screen md:p-4 lg:p-6 pb-20 md:pb-6">
          <div className="app-glass-slab min-h-screen md:min-h-[calc(100vh-3rem)] max-w-[1440px] mx-auto md:rounded-[30px] overflow-x-clip flex flex-col md:flex-row">
            {/* Desktop Left Sidebar */}
            <aside className="hidden md:flex md:w-64 lg:w-72 shrink-0 flex-col justify-between p-4 border-r border-[var(--sage-border)] bg-white/35 dark:bg-white/[0.04] sticky top-0 md:max-h-[calc(100vh-3rem)] overflow-y-auto">
              <div className="space-y-5">
                {/* Brand */}
                <button
                  type="button"
                  onClick={() => setInLanding(true)}
                  className="flex items-center gap-3 text-left w-full p-2 rounded-2xl hover:bg-[var(--sage-card-alt)] transition"
                >
                  <QubiMascot mood="superposition" size={42} />
                  <div>
                    <div className="font-display font-black text-base leading-tight">
                      {t(lang, 'brandName')}
                    </div>
                    <div className="text-[11px] opacity-70">{t(lang, 'tagline')}</div>
                  </div>
                </button>

                {/* Learner Profile Card */}
                <div className="p-3.5 rounded-2xl bg-[var(--sage-card-alt)] border border-[var(--sage-border)] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>
                      {t(lang, 'level')} {lvl.level} • {levelTitle}
                    </span>
                    <span className="text-[#1F5A4A] dark:text-violet-300">
                      {progress.xp} {t(lang, 'xp')}
                    </span>
                  </div>
                  <ProgressBar value={(lvl.intoLevel / lvl.levelSpan) * 100} />
                </div>

                {/* Nav Links */}
                <nav className="space-y-1" aria-label="Dashboard navigation">
                  {navItems.map((item) => {
                    const active = page === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPage(item.id)}
                        className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition ${
                          active
                            ? 'bg-[#1F5A4A] text-white shadow-sm'
                            : 'hover:bg-[var(--sage-card-alt)] opacity-85 hover:opacity-100'
                        }`}
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </aside>

            {/* Main Content Column */}
            <div className="flex-1 flex flex-col min-w-0">
              {/* Top Search & Toggles Bar */}
              <header className="sticky top-0 z-30 px-4 sm:px-7 py-3.5 border-b border-[var(--sage-border)] bg-[var(--sage-card)] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 md:hidden">
                  <QubiMascot mood="superposition" size={32} />
                  <span className="font-display font-black text-sm">{t(lang, 'brandName')}</span>
                </div>

                <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
                  <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t(lang, 'searchPlaceholder')}
                    className="w-full pl-9 pr-4 py-2 rounded-full bg-[var(--sage-card-alt)] border border-[var(--sage-border)] text-xs"
                    aria-label="Search lessons, gates, or glossary terms"
                  />
                </form>

                <div className="flex items-center gap-2">
                                  {user ? (
                                    <>
                                      <span className="hidden xl:inline text-xs font-bold">{user.name}</span>
                                      {user.role === 'admin' && (
                                        <span className="px-2 py-1 rounded-full bg-violet-400/20 text-violet-300 text-[10px] font-black">
                                          {t(lang, 'navAdmin')}
                                        </span>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => void handleLogout()}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[var(--sage-card-alt)] border border-[var(--sage-border)] hover:border-[#1F5A4A]"
                                      >
                                        <LogOut size={13} />
                                        <span className="hidden sm:inline">{t(lang, 'signOut')}</span>
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setInLanding(false);
                                        setPage('auth');
                                      }}
                                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-violet-400 text-[#06040C] hover:bg-violet-300"
                                    >
                                      <LogIn size={13} />
                                      <span className="hidden sm:inline">{t(lang, 'signIn')}</span>
                                    </button>
                                  )}
                                  {/* Site Theme Toggle */}
                  <button
                    type="button"
                    onClick={() => setTheme((th) => (th === 'sage' ? 'dark' : 'sage'))}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[var(--sage-card-alt)] border border-[var(--sage-border)] hover:border-[#1F5A4A]"
                    aria-label={`${theme === 'sage' ? t(lang, 'darkSite') : t(lang, 'sageSite')} — toggle site theme`}
                  >
                    {theme === 'sage' ? <Moon size={13} /> : <Sun size={13} />}
                    <span className="hidden sm:inline">
                      {theme === 'sage' ? t(lang, 'darkSite') : t(lang, 'sageSite')}
                    </span>
                  </button>
                </div>
              </header>

              {/* Page View Area */}
              <main className="flex-1 p-4 sm:p-7 max-w-6xl w-full mx-auto">
                <motion.div
                                  key={page}
                                  initial={{ opacity: 0, y: 8 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ duration: 0.18 }}
                                >
                                      {!['privacy', 'terms', 'not-found'].includes(page) && <h1 className="sr-only">{pageTitle}</h1>}
                                                                            {courseBookCourseId ? (
                                                                                                                                                          <CourseBookView
                                                                                                                                                            courseId={courseBookCourseId}
                                                                                                                                                            lang={lang}
                                                                                                                                                            onBack={() => setCourseBookCourseId(null)}
                                                                                                                                                          />
                                                                                                                                                        ) : page === 'courses' && (
                                                                                                                                                          <CoursesView
                                                                                                                                                            lang={lang}
                                                                                                                                                            user={user}
                                                                                                                                                            catalog={catalog}
                                                                                                                                                            enrollments={enrollments}
                                                                                                                                                            progress={progress}
                                                                                                                                                            selectedCourseId={selectedCourseId}
                                                                                                                                                            onSelectCourse={setSelectedCourseId}
                                                                                                                                                            onEnroll={handleEnroll}
                                                                                                                                                                                        onLessonComplete={handleLessonComplete}
                                                                                                                                                                                        onPracticeComplete={handleLabPractice}
                                                                                                                                                                                        onRequireLogin={(courseId) => {
                                                                                                                                                              setPendingCourseId(courseId);
                                                                                                                                                              setPage('auth');
                                                                                                                                                            }}
                                                                                                                                                            onNavigate={setPage}
                                                                                                                                                                                                                                            onOpenCourseBook={(id) => setCourseBookCourseId(id)}
                                                                                                                                                                                                                                          />
                                                                                                                                                        )}

                                                                            {page === 'admin' &&
                                                                              (user?.role === 'admin' ? (
                                                                                <AdminView lang={lang} onBack={() => setPage('home')} />
                                                                              ) : (
                                                                                <div className="sage-card p-10 text-center text-sm">
                                                                                  <h3 className="text-lg font-black">Admin access required</h3>
                                                                                  <p className="mt-2 opacity-75">Sign in with an administrator account to manage the site.</p>
                                                                                  <button
                                                                                    type="button"
                                                                                    onClick={() => setPage('auth')}
                                                                                    className="btn-sage mt-4 px-4 py-2 text-xs"
                                                                                  >
                                                                                    Sign in
                                                                                  </button>
                                                                                </div>
                                                                              ))}

                                                                            {page === 'home' && (
                                                                                                  <HomeDashboard lang={lang} progress={progress} user={user} onNavigate={setPage} />
                                                                                                )}

                    {page === 'learn' && (
                                          <Suspense fallback={<div role="status" className="sage-card p-6 text-sm text-[var(--sage-muted)]">Loading interactive lesson…</div>}>
                                            <ScrollLessons
                                              completedLessons={progress.completedLessons}
                                              onCompleteLesson={handleCompleteLesson}
                                            />
                                          </Suspense>
                                        )}

                                        {page === 'quantum-computer' && <QuantumComputerView onNavigate={setPage} />}

                    {page === 'bloch' && (
                      <div className="space-y-5">
                        <header className="sage-card p-6 space-y-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-2xl font-black">Interactive Bloch Sphere</h2>
                            <SectionDetails
                              label="Bloch sphere"
                              details="Drag the sphere to set the qubit state, or press a quantum gate. Watch the violet state vector move and Qubi react."
                            />
                          </div>
                          <p className="text-sm opacity-80">
                            Drag the sphere to rotate it, or use the angle sliders and gate buttons to set a precise state.
                          </p>
                        </header>
                        <BlochSphere onInteract={handleBlochInteract} />
                      </div>
                    )}

                    {page === 'circuit' && (
                      <div className="space-y-5">
                        <div className="sage-card p-4 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold opacity-75">Quick Presets:</span>
                            {Object.entries(LAB_PRESETS).map(([k, p]) => (
                              <button
                                key={k}
                                type="button"
                                onClick={() => {
                                  setLabQubits(p.qubits);
                                  setLabOps(p.ops.map((o) => ({ ...o })));
                                  setStepMode(false);
                                  setStepIdx(0);
                                }}
                                className="px-3 py-1.5 rounded-full text-xs font-bold bg-[var(--sage-card-alt)] border border-[var(--sage-border)] hover:border-[#1F5A4A]"
                              >
                                {p.label}
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => setPage('glossary')}
                            className="btn-sage px-4 py-1.5 text-xs"
                          >
                            Ask Tutor / Export Qiskit →
                          </button>
                        </div>

                        <div className="grid lg:grid-cols-12 gap-5 items-start">
                          <div className="lg:col-span-7">
                            <CircuitCanvas
                              numQubits={labQubits}
                              numSteps={7}
                              ops={labOps}
                              activeOpId={stepMode ? snapshots[safeStepIdx].opId : null}
                              stepMode={stepMode}
                              stepLabel={
                                stepMode
                                  ? `Step ${safeStepIdx + 1}/${snapshots.length}: ${snapshots[safeStepIdx].label}`
                                  : undefined
                              }
                              onChangeNumQubits={(n) => {
                                setLabQubits(n);
                                setLabOps((prev) =>
                                  prev.filter((o) => o.target < n && (o.control === undefined || o.control < n)),
                                );
                                setStepMode(false);
                              }}
                              onChangeOps={(ops) => {
                                setLabOps(ops);
                                setStepIdx(0);
                              }}
                              onRun={stepMode ? () => setStepMode(false) : undefined}
                              onReset={() => {
                                setLabOps([]);
                                setStepMode(false);
                                setStepIdx(0);
                              }}
                              onToggleStepMode={() => {
                                setStepMode((s) => !s);
                                setStepIdx(0);
                              }}
                              onPrevStep={() => setStepIdx((i) => Math.max(0, i - 1))}
                              onNextStep={() => setStepIdx((i) => Math.min(snapshots.length - 1, i + 1))}
                            />
                          </div>
                          <div className="lg:col-span-5">
                            <ProbabilityChart numQubits={labQubits} state={currentLabState} />
                          </div>
                        </div>
                      </div>
                    )}

                    {page === 'entanglement' && (
                      <EntanglementPlayground onEntangleAchieved={handleEntangleBadge} />
                    )}

                    {page === 'algorithms' && (
                                          <AlgorithmsView
                                            onLoadCircuitInLab={(qubits, ops) => {
                                              setLabQubits(qubits);
                                              setLabOps(ops);
                                              setStepMode(false);
                                              setPage('circuit');
                                            }}
                                          />
                                        )}

                                        {page === 'codelab' && <CodeLabView lang={lang} />}

                    {page === 'challenges' && (
                      <ChallengesView
                        completedQuizzes={progress.completedQuizzes}
                        puzzleStars={progress.puzzleStars}
                        onQuizPassed={handleQuizPassed}
                        onPuzzleSolved={handlePuzzleSolved}
                      />
                    )}

                    {page === 'noise' && (
                      <NoiseSimulator
                        labNumQubits={labQubits}
                        labOps={labOps}
                        onNoiseUsed={handleNoiseBadge}
                      />
                    )}

                    {page === 'news' && <NewsView />}

                    {page === 'progress' && (
                      user ? (
                        <ProgressView lang={lang} progress={progress} user={user} />
                      ) : (
                        <GuestLock
                          lang={lang}
                          onSignIn={() => setPage('auth')}
                          onContinue={() => setPage('home')}
                        />
                      )
                    )}

                    {page === 'glossary' && (
                      <GlossaryTutorView
                        labNumQubits={labQubits}
                        labOps={labOps}
                        initialSearch={searchQuery}
                      />
                    )}

                    {page === 'settings' && (
                      <SettingsView
                        theme={theme}
                        lang={lang}
                        progress={progress}
                        onToggleTheme={() => setTheme((th) => (th === 'sage' ? 'dark' : 'sage'))}
                                                onToggleReducedMotion={() =>
                                                  setProgress((prev) => ({
                                                    ...prev,
                                                    reducedMotionOverride: !prev.reducedMotionOverride,
                                                  }))
                                                }
                                                onResetProgress={resetLocalProgress}
                      />
                    )}

                                    {page === 'privacy' && <SitePolicyPage page="privacy" />}
                                    {page === 'terms' && <SitePolicyPage page="terms" />}
                                    {page === 'not-found' && <SitePolicyPage page="not-found" />}
                  </motion.div>
                                  <SiteFooter />
                                </main>
                                            </div>
                      </div>
                      {assistantElement}

                                            {/* Mobile Bottom Tab Bar */}
            <nav
              className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--sage-card)] backdrop-blur-xl border-t border-[var(--sage-border)] flex justify-around py-2 px-1 overflow-x-auto"
              aria-label="Mobile bottom navigation"
            >
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPage(item.id)}
                  className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-bold ${
                                      page === item.id
                                        ? 'text-[#1F5A4A] dark:text-violet-300'
                                        : 'text-[#4B5B55] dark:text-slate-300'
                                    }`}
                >
                  {item.icon}
                  <span>{item.shortLabel}</span>
                </button>
              ))}
            </nav>
            <CookieConsentBanner />
                      </div>
                    )}
                  </div>
                  </MotionConfig>
                  </ErrorBoundary>
              );
            }

export default App;
