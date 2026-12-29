import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ModuleScrollStripProps {
  ariaLabel: string;
  navClassName: string;
  children: React.ReactNode;
}

export const ModuleScrollStrip: React.FC<ModuleScrollStripProps> = ({
  ariaLabel,
  navClassName,
  children,
}) => {
  const scrollRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [metrics, setMetrics] = useState({
    canScroll: false,
    thumbWidthPct: 24,
    thumbLeftPct: 0,
    atStart: true,
    atEnd: false,
  });

  const draggingRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startScrollLeft: number;
  }>({ active: false, pointerId: -1, startX: 0, startScrollLeft: 0 });

  const syncMetrics = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollWidth, clientWidth, scrollLeft } = el;
    const maxScroll = Math.max(0, scrollWidth - clientWidth);
    if (maxScroll <= 2) {
      setMetrics({
        canScroll: false,
        thumbWidthPct: 100,
        thumbLeftPct: 0,
        atStart: true,
        atEnd: true,
      });
      return;
    }
    const thumbWidthPct = Math.min(85, Math.max(14, (clientWidth / scrollWidth) * 100));
    const ratio = Math.min(1, Math.max(0, scrollLeft / maxScroll));
    const thumbLeftPct = ratio * (100 - thumbWidthPct);
    setMetrics({
      canScroll: true,
      thumbWidthPct,
      thumbLeftPct,
      atStart: scrollLeft <= 2,
      atEnd: scrollLeft >= maxScroll - 2,
    });
  }, []);

  useEffect(() => {
    syncMetrics();
    const el = scrollRef.current;
    if (!el) return;

    const ro = new ResizeObserver(() => syncMetrics());
    ro.observe(el);
    Array.from(el.children).forEach((child) => ro.observe(child));
    window.addEventListener('resize', syncMetrics);
    const raf = requestAnimationFrame(syncMetrics);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('resize', syncMetrics);
    };
  }, [syncMetrics, children]);

  const scrollByStep = (direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(180, Math.round(el.clientWidth * 0.65));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    const track = trackRef.current;
    if (!el || !track) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    if (maxScroll <= 0) return;

    const rect = track.getBoundingClientRect();
    const thumbPx = (metrics.thumbWidthPct / 100) * rect.width;
    const thumbLeftPx = (metrics.thumbLeftPct / 100) * rect.width;
    const clickX = e.clientX - rect.left;

    const clickedOnThumb = clickX >= thumbLeftPx && clickX <= thumbLeftPx + thumbPx;
    if (!clickedOnThumb) {
      const targetThumbLeft = Math.min(
        Math.max(0, clickX - thumbPx / 2),
        Math.max(1, rect.width - thumbPx)
      );
      const nextRatio = targetThumbLeft / Math.max(1, rect.width - thumbPx);
      el.scrollLeft = nextRatio * maxScroll;
      syncMetrics();
    }

    draggingRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
    };
    track.setPointerCapture(e.pointerId);
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current.active) return;
    const el = scrollRef.current;
    const track = trackRef.current;
    if (!el || !track) return;
    const rect = track.getBoundingClientRect();
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const thumbPx = (metrics.thumbWidthPct / 100) * rect.width;
    const travelPx = Math.max(1, rect.width - thumbPx);
    const deltaX = e.clientX - draggingRef.current.startX;
    el.scrollLeft = Math.min(
      maxScroll,
      Math.max(0, draggingRef.current.startScrollLeft + (deltaX / travelPx) * maxScroll)
    );
    syncMetrics();
  };

  const handleTrackPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current.active) return;
    draggingRef.current.active = false;
    const track = trackRef.current;
    if (track && track.hasPointerCapture(e.pointerId)) {
      track.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div className="min-w-0">
      <nav
        ref={scrollRef}
        aria-label={ariaLabel}
        onScroll={syncMetrics}
        className={`${navClassName} lg-strip-nav`}
      >
        {children}
      </nav>

      {metrics.canScroll && (
        <div
          className="mt-2.5 flex items-center gap-2 lg:hidden select-none"
          role="group"
          aria-label={`${ariaLabel} horizontal scrollbar`}
        >
          <button
            type="button"
            onClick={() => scrollByStep(-1)}
            disabled={metrics.atStart}
            aria-label="Scroll modules left"
            className="w-6 h-6 rounded-full lg-tool flex items-center justify-center text-white disabled:opacity-35 shrink-0"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          <div
            ref={trackRef}
            onPointerDown={handleTrackPointerDown}
            onPointerMove={handleTrackPointerMove}
            onPointerUp={handleTrackPointerUp}
            onPointerCancel={handleTrackPointerUp}
            role="scrollbar"
            aria-orientation="horizontal"
            aria-valuenow={Math.round(metrics.thumbLeftPct)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Scroll portal modules"
            className="relative flex-1 h-2.5 rounded-full bg-[#0a0908]/70 border border-white/18 shadow-inner cursor-pointer touch-none overflow-hidden"
          >
            <div
              className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-[#fff5dc] via-[#f6d48f] to-[#e39a4b] border border-[#fff5dc]/65 shadow-[0_0_10px_rgba(246,212,143,0.45)] transition-[background-color] duration-150"
              style={{
                width: `${metrics.thumbWidthPct}%`,
                left: `${metrics.thumbLeftPct}%`,
              }}
            />
          </div>

          <button
            type="button"
            onClick={() => scrollByStep(1)}
            disabled={metrics.atEnd}
            aria-label="Scroll modules right"
            className="w-6 h-6 rounded-full lg-tool flex items-center justify-center text-white disabled:opacity-35 shrink-0"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
