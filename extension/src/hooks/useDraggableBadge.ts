import { useCallback, useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'cyberlens_badge_pos';
const DRAG_THRESHOLD = 6;   // px — below this is a click
const EDGE_MARGIN = 14;     // px — minimum distance from viewport edges

interface Pos { x: number; y: number }

function clamp(pos: Pos, w: number, h: number): Pos {
  return {
    x: Math.min(Math.max(pos.x, EDGE_MARGIN), w - EDGE_MARGIN),
    y: Math.min(Math.max(pos.y, EDGE_MARGIN), h - EDGE_MARGIN),
  };
}

function defaultPos(): Pos {
  return { x: window.innerWidth - 120, y: window.innerHeight - 48 };
}

export function useDraggableBadge(onClickCallback: () => void) {
  const [pos, setPos] = useState<Pos>(defaultPos);
  const [isDragging, setIsDragging] = useState(false);

  // All mutable drag state in a single ref — zero re-renders during drag
  const d = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    rafId: 0,
    latestX: 0,
    latestY: 0,
  });

  // Load persisted position once on mount
  useEffect(() => {
    try {
      chrome.storage.local.get(STORAGE_KEY, (data) => {
        const saved = data[STORAGE_KEY] as Pos | undefined;
        if (saved) setPos(clamp(saved, window.innerWidth, window.innerHeight));
      });
    } catch { /* unavailable outside extension context */ }
  }, []);

  // Clamp back inside viewport on resize
  useEffect(() => {
    const onResize = () =>
      setPos(p => clamp(p, window.innerWidth, window.innerHeight));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const r = d.current;
    r.active = true;
    r.moved = false;
    r.startX = e.clientX;
    r.startY = e.clientY;
    // Snapshot current pos at drag start via functional read below
    setPos(p => {
      r.originX = p.x;
      r.originY = p.y;
      r.latestX = p.x;
      r.latestY = p.y;
      return p;
    });
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    const r = d.current;
    if (!r.active) return;
    e.stopPropagation();

    const dx = e.clientX - r.startX;
    const dy = e.clientY - r.startY;
    if (!r.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;

    if (!r.moved) { r.moved = true; setIsDragging(true); }

    const clamped = clamp(
      { x: r.originX + dx, y: r.originY + dy },
      window.innerWidth, window.innerHeight,
    );
    r.latestX = clamped.x;
    r.latestY = clamped.y;

    cancelAnimationFrame(r.rafId);
    r.rafId = requestAnimationFrame(() => setPos({ x: r.latestX, y: r.latestY }));
  }, []);

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    const r = d.current;
    if (!r.active) return;
    e.stopPropagation();
    r.active = false;
    setIsDragging(false);

    if (!r.moved) {
      onClickCallback();
      return;
    }

    const finalPos = clamp(
      { x: r.latestX, y: r.latestY },
      window.innerWidth, window.innerHeight,
    );
    setPos(finalPos);
    try { chrome.storage.local.set({ [STORAGE_KEY]: finalPos }); } catch { /* noop */ }
  }, [onClickCallback]);

  return { pos, isDragging, onPointerDown, onPointerMove, onPointerUp };
}
