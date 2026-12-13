import { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowRight,
  Compass,
  Cpu,
  Loader2,
  MessageCircle,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { api, type CourseSummary } from '../lib/api';
import { blobToWav } from '../lib/voice';
import { GLOSSARY } from '../data/glossary';
import { QubiMascot } from './QubiMascot';
import type { CircuitOp } from '../quantum/simulator';

type PageId =
  | 'home'
  | 'courses'
  | 'auth'
  | 'admin'
    | 'learn'
    | 'quantum-computer'
    | 'hardware'
    | 'bloch'
  | 'circuit'
  | 'entanglement'
  | 'algorithms'
  | 'codelab'
  | 'challenges'
  | 'noise'
  | 'news'
  | 'progress'
  | 'glossary'
  | 'settings'
  | 'privacy'
  | 'terms'
  | 'not-found';

type AssistantMessage = {
  id: string;
  role: 'user' | 'qubi';
  text: string;
  time: number;
};

type AssistantProps = {
  page: PageId;
  pageTitle: string;
  catalog: CourseSummary[];
  onNavigate: (page: PageId) => void;
  onOpenCourse: (courseId: string) => void;
  labQubits: number;
  labOps: CircuitOp[];
};

const PAGE_ALIASES: Partial<Record<PageId, string[]>> = {
  home: ['home', 'dashboard', 'start', 'landing'],
  courses: ['courses', 'course catalog', 'shop', 'pricing', 'enroll'],
  learn: ['learn', 'lessons', 'course book', 'reading'],
  'quantum-computer': ['quantum computer', 'inside quantum', 'inside the quantum computer', 'qc', 'majorana'],
  hardware: ['hardware', 'qpu', '3d qpu', 'cryostat', 'dilution refrigerator', 'fridge'],
  bloch: ['bloch', 'bloch sphere', 'block sphere', 'blog sphere', 'bloke sphere', 'blox', 'bloxfrvr', 'sphere', 'state visualiser', 'state visualizer'],
  circuit: ['circuit', 'circuit lab', 'build', 'quantum circuit', 'canvas'],
  entanglement: ['entanglement', 'bell', 'bell state', 'link'],
  algorithms: ['algorithms', 'algorithm', 'grover', 'shor', 'deutsch', 'quantum algorithm'],
  codelab: ['qiskit', 'code lab', 'code', 'lab', 'python'],
  challenges: ['challenges', 'quizzes', 'puzzles', 'quiz'],
  noise: ['noise', 'decoherence', 'error', 'errors', 'noise simulator'],
  news: ['news', 'headlines', 'latest'],
  progress: ['progress', 'streak', 'badges', 'stats', 'my progress'],
  glossary: ['glossary', 'terms', 'tutor', 'dictionary', 'vocab'],
  settings: ['settings', 'preferences', 'theme', 'preferences'],
};

const PAGE_IDS: PageId[] = [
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
];

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/["'`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseCommand(input: string, catalog: CourseSummary[]): { page: PageId; courseId?: string } | null {
  const q = normalize(input);
  if (!q) return null;

  const courseMatches = catalog.filter((course) => {
    const title = normalize(course.title);
    return title === q || q.includes(title) || title.split(' ').every((word) => q.includes(word));
  });
  if (courseMatches.length === 1) return { page: 'courses', courseId: courseMatches[0].id };

  const aliases = PAGE_ALIASES as Record<PageId, string[] | undefined>;
  for (const page of PAGE_IDS) {
    const aliasesForPage = aliases[page] ?? [];
    if (aliasesForPage.some((alias) => q.includes(alias))) return { page };
  }

  if (/(go to|open|show me|take me to|navigate to)\b/.test(q)) {
    const target = q.replace(/^(go to|open|show me|take me to|navigate to)\s+/, '').trim();
    const page = PAGE_ALIASES[target as PageId] ? (target as PageId) : undefined;
    if (page) return { page };
  }

  return null;
}

function fallbackAnswer(input: string, pageTitle: string): string {
  const q = normalize(input);
  if (/^(hi|hello|hey|good (morning|evening)|yo)\b/.test(q)) {
    return `Hi! I'm Qubi. You're on ${pageTitle}. Ask me to explain a concept, take you to a page, or help with your circuit.`;
  }
  if (/(what can you do|help me|how do i use you|what do you do)\b/.test(q)) {
    return 'I can explain quantum concepts, answer questions about your circuit, take you to a page, or open a course. Try “Take me to the Bloch sphere” or “What is entanglement?”.';
  }
  for (const entry of GLOSSARY) {
    const term = normalize(entry.term);
    if (term && q.includes(term)) {
      return `${entry.term}: ${entry.short} Analogy: ${entry.analogy}`;
    }
  }
  if (q.includes('circuit') || q.includes('gate')) {
    return 'Head to the Circuit Lab to build and simulate. I can also explain what a gate does if you name it, like Hadamard, CNOT, or Pauli-Z.';
  }
  if (q.includes('price') || q.includes('cost') || q.includes('pay')) {
    return 'Courses have demo prices in rupees on the Courses page. Pick a course and choose “Buy now” to try the demo checkout; purchases are recorded as enrollments here.';
  }
  return `I'm in offline fallback mode because the AI model isn't configured yet. You can still ask me to take you to a page, look up a glossary term, or check a course price. On ${pageTitle}, try the circuit or glossary tools.`;
}

export function AssistantWidget({
  page,
  pageTitle,
  catalog,
  onNavigate,
  onOpenCourse,
  labQubits,
  labOps,
}: AssistantProps) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome',
      role: 'qubi',
      text: "Hi, I'm Qubi. I can explain a concept, answer a question, or move you around the app. What would you like to do?",
      time: Date.now(),
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const panelId = useId();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const playbackCtxRef = useRef<AudioContext | null>(null);
  const playbackSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const ttsCacheRef = useRef<Map<string, ArrayBuffer>>(new Map());
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const stopAudio = () => {
    if (playbackSourceRef.current) {
      try { playbackSourceRef.current.stop(); } catch { /* already stopped */ }
      playbackSourceRef.current = null;
    }
    if (playbackCtxRef.current) {
      void playbackCtxRef.current.close().catch(() => {});
      playbackCtxRef.current = null;
    }
    setSpeakingId(null);
    setLoadingAudioId(null);
  };

  useEffect(() => {
    return () => {
      stopAudio();
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
    };
  }, []);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
      window.setTimeout(() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight }), 30);
    }
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const navigate = (next: PageId, courseId?: string) => {
    if (courseId) onOpenCourse(courseId);
    else onNavigate(next);
    setOpen(false);
  };

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text || sending) return;
    setError('');
    const userMessage: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      time: Date.now(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');

    const command = parseCommand(text, catalog);
    if (command) {
      setMessages((prev) => [
        ...prev,
        {
          id: `q-${Date.now()}`,
          role: 'qubi',
          text:
            command.courseId
              ? `Opening the course now.`
              : `Taking you to ${command.page === 'home' ? 'the home page' : command.page.replace('_', ' ')}.`,
          time: Date.now(),
        },
      ]);
      navigate(command.page, command.courseId);
      return;
    }

    setSending(true);
    try {
      const history = messages
        .filter((m) => m.id !== 'welcome')
        .slice(-8)
        .map((m) => ({ role: m.role, text: m.text }));
      const data = await api.assistantChat({
        question: text,
        page,
        pageTitle,
        lab: { numQubits: labQubits, ops: labOps },
        history,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `q-${Date.now()}`,
          role: 'qubi',
          text: data.reply,
          time: Date.now(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `q-${Date.now()}`,
          role: 'qubi',
          text: fallbackAnswer(text, pageTitle),
          time: Date.now(),
        },
      ]);
      setError('The AI model is not configured on this server, so I’m using a friendly local fallback.');
    } finally {
      setSending(false);
    }
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    void send(input);
  };

  const speakMessage = async (id: string, text: string) => {
    setError('');
    if (speakingId === id || loadingAudioId === id) {
      stopAudio();
      return;
    }
    stopAudio();
    setLoadingAudioId(id);
    const ctx = new AudioContext();
    playbackCtxRef.current = ctx;
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }
    try {
      let arrayBuffer = ttsCacheRef.current.get(text);
      if (!arrayBuffer) {
        const blob = await api.tutorSpeak(text);
        if (playbackCtxRef.current !== ctx) return;
        arrayBuffer = await blob.arrayBuffer();
        ttsCacheRef.current.set(text, arrayBuffer);
      }
      const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
      if (playbackCtxRef.current !== ctx) return;
      const source = ctx.createBufferSource();
      source.buffer = decoded;
      source.connect(ctx.destination);
      playbackSourceRef.current = source;
      setLoadingAudioId(null);
      setSpeakingId(id);
      source.onended = () => {
        if (playbackCtxRef.current === ctx) stopAudio();
      };
      source.start(0);
    } catch (err) {
      stopAudio();
      setError(err instanceof Error ? err.message : 'Could not play voice.');
    }
  };

  const toggleRecording = async () => {
    setError('');
    if (recording && recorderRef.current) {
      recorderRef.current.stop();
      setRecording(false);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Microphone recording is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size === 0) return;
        setTranscribing(true);
        try {
          const wavBlob = await blobToWav(blob);
          const { transcript } = await api.tutorTranscribe(wavBlob);
          if (transcript) {
            void send(transcript);
          } else {
            setError('No speech detected. Try again.');
          }
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Speech recognition failed.');
        } finally {
          setTranscribing(false);
        }
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setError('Microphone permission denied.');
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label="Open Qubi assistant"
        className="fixed bottom-4 right-4 z-[70] flex items-center gap-2 rounded-full border border-violet-300/30 bg-[#0C0814]/88 px-3 py-2 text-left text-white shadow-[0_18px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl transition hover:scale-[1.02] hover:border-violet-200/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 md:bottom-6 md:right-6 glass-dock"
      >
        <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-violet-400/15 ring-1 ring-inset ring-violet-200/25">
          <QubiMascot mood="superposition" size={34} />
          <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-300 ring-2 ring-[#0C0814]" />
        </span>
        <span className="hidden sm:block leading-tight">
          <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-violet-200/70">Qubi</span>
          <span className="block text-xs font-black">Ask or go anywhere</span>
        </span>
        <MessageCircle size={16} className="ml-1 text-violet-200/80" />
      </button>

      {open && (
        <section
          id={panelId}
          role="dialog"
          aria-label="Qubi assistant"
          className="fixed bottom-20 right-4 z-[70] flex h-[min(72vh,620px)] w-[min(94vw,420px)] flex-col overflow-hidden rounded-3xl border border-violet-300/25 bg-[#0B0713]/92 text-slate-100 shadow-[0_30px_100px_rgba(0,0,0,0.55)] backdrop-blur-2xl md:bottom-24 md:right-6 glass-dock"
        >
          <header className="flex items-start gap-3 border-b border-white/10 bg-gradient-to-br from-violet-500/15 via-transparent to-emerald-400/10 px-4 py-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-violet-400/15 ring-1 ring-inset ring-violet-200/25">
              <QubiMascot mood="superposition" size={40} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-sm font-black">Qubi Assistant</h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/10 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-emerald-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                  online
                </span>
              </div>
              <p className="mt-0.5 truncate text-[11px] text-slate-300">
                Page: {pageTitle} · Route: {page} · Lab: {labQubits} qubit{labQubits === 1 ? '' : 's'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Qubi assistant"
              className="rounded-full p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
            >
              <X size={17} />
            </button>
          </header>

          <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
            <button
              type="button"
              onClick={() => void send('What can you do?')}
              className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-bold text-slate-200 transition hover:border-violet-300/40 hover:bg-violet-400/10"
            >
              What can you do?
            </button>
            <button
              type="button"
              onClick={() => navigate('bloch')}
              className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-bold text-slate-200 transition hover:border-violet-300/40 hover:bg-violet-400/10"
            >
              <Compass size={11} /> Bloch
            </button>
            <button
              type="button"
              onClick={() => navigate('circuit')}
              className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-bold text-slate-200 transition hover:border-violet-300/40 hover:bg-violet-400/10"
            >
              <Cpu size={11} /> Labs
            </button>
          </div>

          <div ref={scrollRef} role="log" aria-live="polite" className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-3">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3 py-2 text-[12.5px] leading-relaxed shadow-sm ${
                    message.role === 'user'
                      ? 'rounded-br-md bg-violet-500/90 text-white'
                      : 'rounded-bl-md border border-white/10 bg-white/5 text-slate-100'
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{message.text}</p>
                  <div className={`mt-1 flex items-center justify-between gap-2 text-[9px] ${message.role === 'user' ? 'text-violet-100/70' : 'text-slate-400'}`}>
                    <span className="inline-flex items-center gap-1">
                      {message.role === 'qubi' && <Sparkles size={10} />}
                      {new Date(message.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {message.role === 'qubi' && (
                      <button
                        type="button"
                        onClick={() => void speakMessage(message.id, message.text)}
                        aria-label={speakingId === message.id || loadingAudioId === message.id ? 'Stop speaking' : 'Listen to Qubi'}
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[9.5px] font-bold text-slate-200 transition hover:border-violet-300/40 hover:bg-violet-400/15"
                      >
                        {speakingId === message.id ? <Square size={9} /> : <Volume2 size={10} />}
                        {loadingAudioId === message.id ? 'Loading…' : speakingId === message.id ? 'Stop' : 'Listen'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {sending && (
              <div className="flex items-center gap-2 text-[11px] text-slate-300">
                <Loader2 size={13} className="animate-spin text-violet-300" />
                Qubi is thinking…
              </div>
            )}
          </div>

          {error && (
            <div className="mx-3 mb-1 rounded-xl border border-amber-300/25 bg-amber-300/10 px-3 py-2 text-[10.5px] leading-relaxed text-amber-100">
              {error}
            </div>
          )}

          <form onSubmit={submit} className="border-t border-white/10 p-2.5">
            <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-white/5 p-1.5 focus-within:border-violet-300/50 focus-within:ring-2 focus-within:ring-violet-300/20">
              <label htmlFor="qubi-assistant-input" className="sr-only">
                Ask Qubi a question
              </label>
              <textarea
                id="qubi-assistant-input"
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    void send(input);
                  }
                }}
                placeholder={recording ? 'Listening… click Stop when done' : transcribing ? 'Transcribing…' : 'Ask, or say “take me to Bloch”'}
                className="max-h-24 min-h-[38px] flex-1 resize-none bg-transparent px-2 py-1.5 text-[12.5px] leading-relaxed text-slate-100 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => void toggleRecording()}
                disabled={sending || transcribing}
                aria-label={recording ? 'Stop voice recording' : 'Speak to Qubi'}
                title={recording ? 'Stop recording & send' : 'Speak command or question'}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition disabled:cursor-not-allowed disabled:opacity-40 ${
                  recording
                    ? 'bg-rose-500 text-white hover:bg-rose-400'
                    : 'border border-white/15 bg-white/5 text-slate-200 hover:border-violet-300/40 hover:bg-violet-400/15'
                }`}
              >
                {transcribing ? <Loader2 size={16} className="animate-spin" /> : recording ? <MicOff size={16} /> : <Mic size={16} />}
              </button>
              <button
                type="submit"
                disabled={!input.trim() || sending}
                aria-label="Send message to Qubi"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-400 text-[#0B0713] transition hover:bg-violet-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              </button>
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2 px-1 text-[9px] text-slate-400">
              <span>Qubi can navigate and explain. AI answers need the server key configured.</span>
              <button
                type="button"
                onClick={() => {
                  setMessages((prev) => [
                    ...prev,
                    {
                      id: `q-${Date.now()}`,
                      role: 'qubi',
                      text: 'Try “Take me to the Circuit Lab” or “What is superposition?”.',
                      time: Date.now(),
                    },
                  ]);
                }}
                className="inline-flex items-center gap-1 font-bold text-violet-200/80 hover:text-violet-100"
              >
                Try an example <ArrowRight size={10} />
              </button>
            </div>
          </form>
        </section>
      )}
    </>
  );
}