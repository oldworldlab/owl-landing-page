"use client";

import { useEffect, useRef, type TouchEvent as ReactTouch } from "react";

export function useGallerySwipe(step: (direction: number) => void) {
  const ref = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    // A browser fling can swallow the very next tap. Take ownership only
    // of a horizontal drag, leaving vertical scroll and pinch zoom alone.
    function move(event: TouchEvent) {
      if (!start.current || event.touches.length !== 1 || !event.cancelable)
        return;
      const touch = event.touches[0];
      const dx = Math.abs(touch.clientX - start.current.x);
      const dy = Math.abs(touch.clientY - start.current.y);
      if (dx > Math.max(8, dy * 1.6)) event.preventDefault();
    }
    element.addEventListener("touchmove", move, { passive: false });
    return () => element.removeEventListener("touchmove", move);
  }, []);

  return {
    ref,
    onTouchStart(event: ReactTouch) {
      const touch = event.touches[0];
      start.current =
        event.touches.length === 1
          ? { x: touch.clientX, y: touch.clientY }
          : null;
    },
    onTouchCancel() {
      start.current = null;
    },
    onTouchEnd(event: ReactTouch) {
      if (!start.current) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - start.current.x;
      const dy = touch.clientY - start.current.y;
      start.current = null;
      if (Math.abs(dx) > Math.max(56, Math.abs(dy) * 1.6))
        step(dx < 0 ? 1 : -1);
    },
  };
}
