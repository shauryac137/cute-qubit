import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { lookupTerm } from '../data/glossary';

const PANEL_WIDTH = 360;

interface TermTooltipProps {
  term: string;
  children?: React.ReactNode;
}

/**
 * Inline hover/focus tooltip explaining technical quantum terms in plain language.
 */
export const TermTooltip: React.FC<TermTooltipProps> = ({ term, children }) => {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const entry = lookupTerm(term);

    const wrapperRef = useRef<HTMLSpanElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState<React.CSSProperties>({ top: 0, left: 0, width: PANEL_WIDTH });
    const id = useId();

    const place = useCallback(() => {
      const wrapper = wrapperRef.current;
      if (!wrapper) return;
      const rect = wrapper.getBoundingClientRect();
      const width = Math.min(PANEL_WIDTH, window.innerWidth - 16);
      const left = Math.max(8, Math.min(rect.left + rect.width / 2 - width / 2, window.innerWidth - width - 8));
      const panelHeight = panelRef.current?.offsetHeight ?? 180;
      const spaceAbove = rect.top;
      const placement = spaceAbove > panelHeight + 16 ? 'top' : 'bottom';
      const rawTop = placement === 'top' ? rect.top - panelHeight - 8 : rect.bottom + 8;
      const top = Math.max(8, Math.min(rawTop, window.innerHeight - panelHeight - 8));

      setPosition({ top, left, width });
    }, []);

    useLayoutEffect(() => {
      if (!open) return;
      place();

      const handleResize = () => place();
      const handleScroll = () => place();
      window.addEventListener('resize', handleResize);
      window.addEventListener('scroll', handleScroll, true);
      return () => {
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('scroll', handleScroll, true);
      };
    }, [open, place]);

    useEffect(() => {
      if (!open || pinned) return;

      const handlePointerDown = (event: MouseEvent) => {
        const target = event.target as Node;
        if (!wrapperRef.current?.contains(target) && !panelRef.current?.contains(target)) {
          setOpen(false);
        }
      };

      document.addEventListener('mousedown', handlePointerDown);
      return () => document.removeEventListener('mousedown', handlePointerDown);
    }, [open, pinned]);

    if (!entry) return <>{children ?? term}</>;

    const show = () => {
      if (pinned) return;
      setOpen(true);
      requestAnimationFrame(place);
    };

    const hide = () => {
      if (!pinned) setOpen(false);
    };

    const toggle = () => {
      if (pinned) {
        setPinned(false);
        setOpen(false);
        return;
      }
      setPinned(true);
      setOpen(true);
      requestAnimationFrame(place);
    };

    const close = () => {
      setPinned(false);
      setOpen(false);
    };

    const triggerLabel = typeof children === 'string' ? children : term;

    return (
    <span
      className="relative inline-block"
      onMouseEnter={show}
            onMouseLeave={hide}
    >
      <button
        type="button"
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={toggle}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') close();
                }}
                className="underline decoration-dotted decoration-violet-500/80 underline-offset-4 font-semibold hover:text-violet-500 transition-colors cursor-help"
                aria-label={`${triggerLabel} — explain ${entry.term}`}
                aria-expanded={open}
                aria-controls={open ? id : undefined}
                aria-haspopup="dialog"
              >
        {children ?? term}
      </button>

      {open &&
              createPortal(
                <div
                  ref={panelRef}
                  id={id}
                  role="dialog"
                  aria-label={`${entry.term} details`}
                  style={position}
                  className="fixed z-[100] rounded-2xl border border-violet-400/40 bg-[#0C0814] p-3.5 text-[#F8FBF7] shadow-2xl"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-black uppercase tracking-[0.16em] text-violet-300">Term details</p>
                      <p className="mt-0.5 text-sm font-black leading-snug">{entry.term}</p>
                    </div>
                    <button
                      type="button"
                      onClick={close}
                      aria-label="Close term details"
                      className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-white/10 text-slate-300 transition hover:bg-white/10 hover:text-white"
                    >
                      <X size={13} aria-hidden="true" />
                    </button>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-200 break-words">{entry.short}</p>
                  <p className="mt-2 text-xs leading-relaxed text-emerald-300/90 italic break-words">
                    Analogy: {entry.analogy}
                  </p>
                </div>,
                document.body,
              )}
    </span>
  );
};
