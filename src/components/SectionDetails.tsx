import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Info, X } from 'lucide-react';

interface SectionDetailsProps {
  label: string;
  details: React.ReactNode;
  className?: string;
}

const PANEL_WIDTH = 340;

export const SectionDetails: React.FC<SectionDetailsProps> = ({ label, details, className = '' }) => {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<React.CSSProperties>({ top: 0, left: 0, width: PANEL_WIDTH });
  const id = useId();

  const place = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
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
      if (!triggerRef.current?.contains(target) && !panelRef.current?.contains(target)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [open, pinned]);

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

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--sage-border)] bg-[var(--sage-card-alt)] text-[var(--sage-muted)] transition hover:border-violet-400/70 hover:bg-violet-500/15 hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/70 dark:hover:text-violet-300 ${className}`}
        aria-label={`${label} details`}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-haspopup="dialog"
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onClick={toggle}
        onKeyDown={(event) => {
          if (event.key === 'Escape') close();
        }}
      >
        <Info size={14} aria-hidden="true" />
      </button>

      {open &&
        createPortal(
          <div
            ref={panelRef}
            id={id}
            role="dialog"
            aria-label={`${label} details`}
            style={position}
            className="fixed z-[100] rounded-2xl border border-violet-400/40 bg-[#0C0814] p-4 text-[#F8FBF7] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-violet-300">Section details</p>
                <p className="mt-0.5 text-sm font-black leading-snug">{label}</p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close details"
                className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-white/10 text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <X size={13} aria-hidden="true" />
              </button>
            </div>
            <div className="mt-2 text-sm leading-relaxed text-slate-200 break-words">{details}</div>
          </div>,
          document.body,
        )}
    </>
  );
};