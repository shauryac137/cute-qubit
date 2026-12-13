import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Code2, Copy, MessageCircle, Mic, MicOff, Search, Send, Square, Volume2 } from 'lucide-react';
import { GLOSSARY } from '../data/glossary';
import {
  cAbsSq,
  explainCircuitForTutor,
  exportToQiskit,
  simulateCircuit,
  type CircuitOp,
} from '../quantum/simulator';
import { api } from '../lib/api';
import { QubiMascot } from './QubiMascot';
import { SectionDetails } from './SectionDetails';

interface GlossaryTutorViewProps {
  labNumQubits: number;
  labOps: CircuitOp[];
  initialSearch?: string;
}

interface ChatMsg {
  role: 'qubi' | 'user';
  text: string;
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={i} className="px-1 py-0.5 rounded bg-black/10 dark:bg-white/10 font-mono text-[11px]">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

async function blobToWav(blob: Blob): Promise<Blob> {
  const targetRate = 16000;
  const ctx = new AudioContext();
  try {
    const arrayBuffer = await blob.arrayBuffer();
    const decoded = await ctx.decodeAudioData(arrayBuffer);
    const frameCount = Math.max(1, Math.ceil(decoded.duration * targetRate));
    const offline = new OfflineAudioContext(1, frameCount, targetRate);
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start(0);
    const rendered = await offline.startRendering();
    const samples = rendered.getChannelData(0);

    const wavBuffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(wavBuffer);
    const writeStr = (offset: number, str: string) => {
      for (let i = 0; i < str.length; i += 1) view.setUint8(offset + i, str.charCodeAt(i));
    };
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + samples.length * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, targetRate, true);
    view.setUint32(28, targetRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, samples.length * 2, true);
    for (let i = 0; i < samples.length; i += 1) {
      const clamped = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(44 + i * 2, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    }
    return new Blob([wavBuffer], { type: 'audio/wav' });
  } finally {
    await ctx.close();
  }
}

export const GlossaryTutorView: React.FC<GlossaryTutorViewProps> = ({
  labNumQubits,
  labOps,
  initialSearch = '',
}) => {
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState<'All' | 'Core' | 'Gates' | 'Algorithms' | 'Hardware'>('All');

  const labState = useMemo(() => simulateCircuit(labNumQubits, labOps), [labNumQubits, labOps]);
  const qiskitCode = useMemo(() => exportToQiskit(labNumQubits, labOps), [labNumQubits, labOps]);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    };
  }, []);

  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'qubi',
      text: "Hi! I'm Qubi, your quantum study buddy. Ask me anything about the circuit you currently have in Circuit Lab—or click a quick question below!",
    },
  ]);
  const [input, setInput] = useState('');
  const [asking, setAsking] = useState(false);
  const [fallbackNote, setFallbackNote] = useState('');
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const [loadingAudioIdx, setLoadingAudioIdx] = useState<number | null>(null);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const chatEndRef = useRef<HTMLDivElement | null>(null);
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
    setSpeakingIdx(null);
    setLoadingAudioIdx(null);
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
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, asking]);

  const speakMessage = async (idx: number, text: string) => {
    setVoiceError('');
    if (speakingIdx === idx || loadingAudioIdx === idx) {
      stopAudio();
      return;
    }
    stopAudio();
    setLoadingAudioIdx(idx);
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
      setLoadingAudioIdx(null);
      setSpeakingIdx(idx);
      source.onended = () => {
        if (playbackCtxRef.current === ctx) stopAudio();
      };
      source.start(0);
    } catch (err) {
      stopAudio();
      setVoiceError(err instanceof Error ? err.message : 'Could not play voice.');
    }
  };

  const toggleRecording = async () => {
    setVoiceError('');
    if (recording && recorderRef.current) {
      recorderRef.current.stop();
      setRecording(false);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setVoiceError('Microphone recording is not supported in this browser.');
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
            setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
          } else {
            setVoiceError('No speech detected. Try again.');
          }
        } catch (err) {
          setVoiceError(err instanceof Error ? err.message : 'Speech recognition failed.');
        } finally {
          setTranscribing(false);
        }
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setVoiceError('Microphone permission denied.');
    }
  };

  const filteredGlossary = GLOSSARY.filter((entry) => {
    const matchesCat = category === 'All' || entry.category === category;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      entry.term.toLowerCase().includes(q) ||
      entry.short.toLowerCase().includes(q) ||
      entry.analogy.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const askTutor = async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed || asking) return;
    const historySnapshot = messages;
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setAsking(true);
    try {
      const { reply } = await api.tutorChat({
        question: trimmed,
        history: historySnapshot,
        circuit: {
          numQubits: labNumQubits,
          ops: labOps,
          probabilities: labState.map((amp, i) => ({
            basis: `|${i.toString(2).padStart(labNumQubits, '0')}>`,
            prob: cAbsSq(amp),
          })),
        },
      });
      setMessages((prev) => [...prev, { role: 'qubi', text: reply }]);
      setFallbackNote('');
    } catch (err) {
      const fallback = explainCircuitForTutor(labNumQubits, labOps, labState, trimmed);
      setMessages((prev) => [...prev, { role: 'qubi', text: fallback }]);
      setFallbackNote(
        err instanceof Error && err.message
          ? `Using offline tutor (${err.message})`
          : 'Using offline tutor (AI service unavailable).',
      );
    } finally {
      setAsking(false);
    }
  };

  const copyCode = async () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
      try {
        await navigator.clipboard.writeText(qiskitCode);
        setCopied(true);
        copyTimer.current = window.setTimeout(() => {
          copyTimer.current = null;
          setCopied(false);
        }, 1800);
      } catch {
        // ignore clipboard errors in restricted browsers
      }
    };

  return (
    <div className="space-y-6">
      {/* Top Row: AI Chat Tutor + Export to Qiskit */}
      <div className="grid lg:grid-cols-12 gap-5">
        {/* AI Tutor Panel */}
        <div className="lg:col-span-7 sage-card p-5 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <QubiMascot mood="superposition" size={56} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-lg font-black flex items-center gap-2">
                              <MessageCircle size={18} className="text-[#1F5A4A]" /> Qubi’s Plain-Language Tutor
                            </h2>
                            <SectionDetails
                              label="Qubi’s Plain-Language Tutor"
                              details="Ask Qubi why your circuit behaves a certain way. The tutor inspects your active Circuit Lab and explains the results in plain language."
                            />
                          </div>
              <p className="text-xs opacity-75">
                Inspecting your active Circuit Lab ({labNumQubits} qubit{labNumQubits > 1 ? 's' : ''},{' '}
                {labOps.length} gate{labOps.length === 1 ? '' : 's'}).
              </p>
            </div>
          </div>

          {/* Quick prompts */}
          <div className="flex flex-wrap gap-2">
            {[
              'Why did my output split 50/50?',
              'Are my qubits entangled?',
              'What does phase do?',
              'Explain my current circuit',
            ].map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => askTutor(prompt)}
                className="px-3 py-1.5 rounded-full text-xs font-bold bg-[var(--sage-card-alt)] border border-[var(--sage-border)] hover:border-[#1F5A4A]"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Chat Log */}
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                  m.role === 'qubi'
                    ? 'bg-[var(--sage-card-alt)] border border-[var(--sage-border)]'
                    : 'bg-[#1F5A4A] text-white ml-8'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <strong>{m.role === 'qubi' ? 'Qubi' : 'You'}</strong>
                  {m.role === 'qubi' && (
                    <button
                      type="button"
                      onClick={() => void speakMessage(idx, m.text)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--sage-card)] border border-[var(--sage-border)] hover:border-[#1F5A4A]"
                      aria-label={speakingIdx === idx || loadingAudioIdx === idx ? 'Stop speaking' : 'Listen to Qubi'}
                    >
                      {speakingIdx === idx ? <Square size={10} /> : <Volume2 size={11} />}
                      {loadingAudioIdx === idx ? 'Loading…' : speakingIdx === idx ? 'Stop' : 'Listen'}
                    </button>
                  )}
                </div>
                <div>{renderInlineFormatting(m.text)}</div>
              </div>
            ))}
            {asking && (
              <div className="p-3 rounded-2xl text-xs leading-relaxed bg-[var(--sage-card-alt)] border border-[var(--sage-border)] opacity-75">
                <strong className="block mb-0.5">Qubi</strong>
                Thinking…
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          {fallbackNote && <p className="text-[11px] text-amber-600 dark:text-amber-400">{fallbackNote}</p>}

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void askTutor(input);
            }}
            className="flex gap-2"
          >
            <button
              type="button"
              onClick={() => void toggleRecording()}
              disabled={asking || transcribing}
              className={`px-3 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1 border disabled:opacity-60 ${
                recording
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-[var(--sage-card-alt)] border-[var(--sage-border)] hover:border-[#1F5A4A]'
              }`}
              aria-label={recording ? 'Stop voice recording' : 'Ask with voice'}
              title={recording ? 'Stop recording' : 'Speak to Qubi'}
            >
              {recording ? <MicOff size={13} /> : <Mic size={13} />}
              {recording ? 'Stop' : transcribing ? '…' : 'Mic'}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={recording ? 'Listening…' : transcribing ? 'Transcribing…' : 'Ask why your circuit behaves a certain way...'}
              disabled={asking}
              className="flex-1 px-4 py-2 rounded-full bg-[var(--sage-card-alt)] border border-[var(--sage-border)] text-xs disabled:opacity-60"
              aria-label="Ask Qubi tutor a question"
            />
            <button
              type="submit"
              disabled={asking}
              className="btn-sage px-4 py-2 text-xs inline-flex items-center gap-1 disabled:opacity-60"
            >
              <Send size={13} /> {asking ? 'Asking…' : 'Ask'}
            </button>
          </form>
          {voiceError && <p className="text-[11px] text-rose-500">{voiceError}</p>}
        </div>

        {/* Export to Qiskit */}
        <div className="lg:col-span-5 lab-panel p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-violet-400">
                Python Code Bridge
              </span>
              <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                              <Code2 size={17} className="text-violet-300" /> Export to Qiskit
                            </h3>
                            <SectionDetails
                              label="Export to Qiskit"
                              details="Copy a Python snippet for your current circuit. The app simulates it locally; the snippet can be run in a Python environment with Qiskit installed."
                            />
                          </div>
            </div>
            <button
              type="button"
              onClick={copyCode}
              className="btn-violet inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? 'Copied!' : 'Copy Python'}
            </button>
          </div>

          <pre tabIndex={0} role="region" aria-label="Circuit transcript" className="circuit-subpanel p-3.5 text-[11px] leading-relaxed text-violet-100 overflow-x-auto max-h-64">
            <code>{qiskitCode}</code>
          </pre>

          <p className="text-[11px] text-slate-400">
            Generated live from your current Circuit Lab gates. Paste into Python with Qiskit installed to
            run on IBM’s simulators or real quantum hardware!
          </p>
        </div>
      </div>

      {/* Searchable Glossary */}
      <div className="sage-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-black">Friendly Quantum Glossary</h3>
            <p className="text-xs opacity-75">Plain-language definitions + real-world analogies.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter terms..."
                className="pl-8 pr-3 py-1.5 rounded-full bg-[var(--sage-card-alt)] border border-[var(--sage-border)] text-xs"
                aria-label="Search glossary terms"
              />
            </div>

            {(['All', 'Core', 'Gates', 'Algorithms', 'Hardware'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold ${
                  category === cat ? 'btn-sage' : 'bg-[var(--sage-card-alt)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-3">
          {filteredGlossary.map((item) => (
            <div
              key={item.term}
              className="p-4 rounded-2xl bg-[var(--sage-card-alt)] border border-[var(--sage-border)] space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-sm">{item.term}</h4>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1F5A4A]/15 text-emerald-900 dark:text-emerald-300">
                  {item.category}
                </span>
              </div>
              <p className="text-xs opacity-90 leading-relaxed">{item.short}</p>
              <p className="text-xs italic opacity-75">Analogy: {item.analogy}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
