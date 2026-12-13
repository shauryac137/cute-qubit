import React, { useEffect, useState } from 'react';
import { Dices, RefreshCw } from 'lucide-react';
import {
  cAbsSq,
  cPhase,
  formatBasis,
  formatComplex,
  sampleShots,
  type Complex,
} from '../quantum/simulator';

interface ProbabilityChartProps {
  numQubits: number;
  state: Complex[];
  title?: string;
}

/**
 * Live probability histogram + amplitude/phase color wheel table,
 * with toggle between Ideal Probabilities and Monte Carlo Shot Sampling.
 */
export const ProbabilityChart: React.FC<ProbabilityChartProps> = ({
  numQubits,
  state,
  title = 'Live Probabilities & State Vector',
}) => {
  const [mode, setMode] = useState<'ideal' | 'shots'>('ideal');
  const [shotsCount, setShotsCount] = useState(1000);
  const [counts, setCounts] = useState<Record<string, number>>(() =>
    sampleShots(state, numQubits, 1000),
  );

  useEffect(() => {
    if (mode === 'shots') {
      setCounts(sampleShots(state, numQubits, shotsCount));
    }
  }, [state, numQubits, shotsCount, mode]);

  const reroll = () => {
    setCounts(sampleShots(state, numQubits, shotsCount));
  };

  return (
    <div className="lab-panel p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-violet-400">
            Measurement &amp; Phases
          </span>
          <h3 className="text-lg font-extrabold text-white">{title}</h3>
        </div>

        <div className="flex items-center gap-1.5 bg-[#0C0814] border border-violet-500/20 rounded-full p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMode('ideal')}
            className={`px-3 py-1 rounded-full font-bold transition ${
              mode === 'ideal' ? 'bg-violet-400 text-[#06040C]' : 'text-slate-300 hover:text-white'
            }`}
          >
            Ideal probabilities
          </button>
          <button
            type="button"
            onClick={() => setMode('shots')}
            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-bold transition ${
              mode === 'shots' ? 'bg-violet-400 text-[#06040C]' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Dices size={12} /> Run {shotsCount} shots
          </button>
        </div>
      </div>

      {/* Shots Slider */}
      {mode === 'shots' && (
        <div className="circuit-subpanel px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3 flex-1 min-w-[200px]">
            <span className="text-violet-300 font-bold shrink-0">Shots: {shotsCount}</span>
            <input
              type="range"
              min={20}
              max={2000}
              step={20}
              value={shotsCount}
              onChange={(e) => setShotsCount(Number(e.target.value))}
              className="w-full accent-violet-400"
              aria-label="Number of measurement shots"
            />
          </div>
          <button
            type="button"
            onClick={reroll}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-violet-400/20 border border-violet-400/50 text-violet-300 font-bold hover:bg-violet-400/30"
          >
            <RefreshCw size={12} /> Sample Again
          </button>
        </div>
      )}

      {/* Animated Histogram + Phase Color Wheel Table */}
      <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
        {state.map((amp, i) => {
          const label = formatBasis(i, numQubits);
          const idealPct = cAbsSq(amp) * 100;
          const shotCount = counts[label] ?? 0;
          const shotPct = (shotCount / shotsCount) * 100;
          const displayPct = mode === 'ideal' ? idealPct : shotPct;

          const phaseRad = cPhase(amp);
          const phaseDeg = Math.round(((phaseRad < 0 ? phaseRad + 2 * Math.PI : phaseRad) * 180) / Math.PI);
          // Map phase [0..360] onto an HSL color wheel (shift so 0° = violet ~270°)
          const wheelHue = (phaseDeg + 270) % 360;
          const active = idealPct > 0.05 || (mode === 'shots' && shotCount > 0);

          return (
            <div
              key={label}
              className={`circuit-subpanel px-3 py-2 flex items-center gap-3 transition-opacity ${
                active ? 'opacity-100' : 'opacity-40'
              }`}
            >
              <span className="font-mono-code text-xs font-bold text-violet-300 w-14 shrink-0">
                |{label}⟩
              </span>

              {/* Phase Color Wheel Indicator */}
              <div
                className="relative w-6 h-6 rounded-full shrink-0 border border-white/25"
                style={{
                  background: active
                    ? `conic-gradient(from 0deg, hsl(${wheelHue}, 90%, 58%), hsl(${(wheelHue + 60) % 360}, 85%, 52%), hsl(${wheelHue}, 90%, 58%))`
                    : 'rgba(148,163,184,0.15)',
                }}
                role="img"
                                title={idealPct > 0.05 ? `Phase angle: ${phaseDeg}°` : 'Zero amplitude'}
                                aria-label={`Phase ${phaseDeg} degrees`}
              >
                <span
                  className="absolute top-1/2 left-1/2 w-2.5 h-[2px] bg-[#06040C] origin-left -translate-y-1/2"
                  style={{ transform: `translateY(-50%) rotate(${-phaseDeg}deg)` }}
                />
              </div>

              {/* Histogram Bar */}
              <div className="flex-1 h-3 rounded-full bg-[#06040C] border border-violet-500/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#A855F7] transition-all duration-300"
                  style={{ width: `${Math.min(100, displayPct)}%` }}
                />
              </div>

              {/* Percentage / Shots */}
              <div className="w-24 text-right text-xs font-bold shrink-0">
                <span className="text-violet-300">{displayPct.toFixed(1)}%</span>
                {mode === 'shots' && (
                  <span className="block text-[10px] text-slate-400 font-normal">
                    {shotCount}/{shotsCount} shots
                  </span>
                )}
              </div>

              {/* Complex Amplitude */}
              <code className="hidden sm:block w-28 text-right text-[11px] text-slate-300 shrink-0">
                {formatComplex(amp)}
              </code>
            </div>
          );
        })}
      </div>
    </div>
  );
};
