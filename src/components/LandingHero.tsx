import React, { useState } from 'react';
import { ArrowRight, Atom, Compass } from 'lucide-react';
import { BlochSphere } from './BlochSphere';
import { QubiMascot } from './QubiMascot';
import { SectionDetails } from './SectionDetails';
import { t, type Language } from '../data/i18n';

interface LandingHeroProps {
  lang: Language;
  onStart: () => void;
  onOpenBloch: () => void;
  onCourses: () => void;
  onSignIn: () => void;
}

export const LandingHero: React.FC<LandingHeroProps> = ({ lang, onStart, onOpenBloch, onCourses, onSignIn }) => {
  const [cursorOffset, setCursorOffset] = useState({ x: 0.2, y: 0.1 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setCursorOffset({ x: nx, y: ny });
  };

  return (
    <section
          onMouseMove={handleMouseMove}
          className="relative min-h-screen overflow-hidden bg-[#06040C] px-6 py-8 text-[#F8FBF7] md:px-14 flex flex-col justify-between"
        >

          <header role="banner" className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between">
        <div className="flex items-center gap-3">
          <QubiMascot mood="superposition" size={42} />
          <span className="font-display text-lg font-extrabold tracking-tight text-[#D8B4FE]">
            CUTE QUBIT
          </span>
        </div>
        <nav aria-label="Landing page actions">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCourses}
              className="rounded-xl border border-[#D8B4FE]/30 px-4 py-2 text-xs font-bold text-violet-300 transition hover:border-[#D8B4FE]/60 hover:bg-white/[0.04]"
            >
              Explore courses
            </button>
            <button
              type="button"
              onClick={onSignIn}
              className="btn-violet px-4 py-2 text-xs"
            >
              Sign in / Join
            </button>
          </div>
        </nav>
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-10 py-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-violet-300/90">
            <Atom size={14} /> Interactive quantum learning
          </p>

          <div className="flex flex-wrap items-center gap-3">
                      <h1 className="font-display text-5xl font-black leading-[0.98] tracking-tight text-[#F8FBF7] sm:text-6xl lg:text-7xl">
                        Learn <span className="text-violet-300">quantum</span> by building it.
                      </h1>
                      <SectionDetails
                        label="Why build quantum?"
                        details="This classroom-style app teaches qubits, circuits, and entanglement by letting you build and run them in the browser. Start with a single qubit, run a gate, and watch the probabilities change."
                      />
                    </div>

          <p className="max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
            Understand qubits, circuits, and entanglement by building them in your browser. Start with a
            single qubit, run a gate, and watch the probabilities change.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onStart}
              className="btn-violet inline-flex items-center gap-2 px-7 py-3.5 text-base"
            >
              {t(lang, 'startLearning')} <ArrowRight size={18} />
            </button>
            <button
              type="button"
              onClick={onOpenBloch}
              className="inline-flex items-center gap-2 rounded-xl border border-[#D8B4FE]/30 bg-[#0C0814] px-6 py-3.5 text-sm font-bold text-violet-100 transition hover:border-[#D8B4FE]/60"
            >
              <Compass size={16} /> {t(lang, 'exploreBloch')}
            </button>
          </div>
        </div>

        <div className="relative flex flex-col items-center justify-center lg:col-span-5">
          <div className="flex flex-col items-center rounded-2xl border border-[#D8B4FE]/25 bg-[#0C0814] p-6">
            <QubiMascot mood="superposition" size={115} className="relative -mb-3 z-10 qubi-float" />
            <BlochSphere mini cursorOffset={cursorOffset} />
            <p className="mt-2 max-w-xs text-center text-xs leading-5 text-slate-300">
              Move your cursor — the mini Bloch sphere follows you.
            </p>
          </div>
        </div>
      </main>

      <footer role="contentinfo" className="relative z-10 mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-[#D8B4FE]/15 pt-4 text-xs text-slate-400">
        <span>Client-side simulation · No setup</span>
        <span>English</span>
      </footer>
    </section>
  );
};