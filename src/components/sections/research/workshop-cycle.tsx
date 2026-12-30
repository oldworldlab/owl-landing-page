"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { Pause, Play } from "lucide-react";
import type { Workshop } from "@/lib/workshop";
import type { SceneController } from "./workshop-model";

export function WorkshopCycle({
  controller,
  labels,
  assembly,
}: {
  controller: RefObject<SceneController | null>;
  labels: Workshop;
  assembly: boolean;
}) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reverse, setReverse] = useState(false);
  const [playing, setPlaying] = useState(false);
  const animate = useRef<((fraction: number) => void) | null>(null);
  const track = useRef<HTMLInputElement>(null);
  const progress = useRef(0);
  useEffect(() => {
    const model = controller.current;
    if (!model) return;
    const abort = new AbortController();
    model
      .motion(abort.signal)
      .then((fn) => {
        if (!abort.signal.aborted) {
          animate.current = fn;
          setReady(true);
        }
      })
      .catch(() => {
        if (!abort.signal.aborted) setFailed(true);
      });
    return () => {
      abort.abort();
      animate.current = null;
    };
  }, [controller]);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    function advance(now: number) {
      // This time scale is chosen for visibility and carries no production rate.
      const step =
        Math.min(140, Math.max(0, now - last)) / (assembly ? 2400 : 6800);
      const next = reverse
        ? Math.max(0, progress.current - step)
        : Math.min(1, progress.current + step);
      last = now;
      progress.current = next;
      if (track.current) track.current.value = String(Math.round(next * 1000));
      animate.current?.(next);
      if (reverse ? next > 0 : next < 1) frame = requestAnimationFrame(advance);
      else {
        setPlaying(false);
        if (assembly) setReverse(!reverse);
      }
    }
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [playing, assembly, reverse]);

  if (failed)
    return (
      <span role="status" className="ws-cycle">
        {labels.unavailable}
      </span>
    );
  return (
    <div className="ws-cycle" aria-busy={!ready}>
      <button
        type="button"
        disabled={!ready}
        onClick={() => {
          if (!assembly && progress.current >= 1) progress.current = 0;
          setPlaying((value) => !value);
        }}
      >
        {playing ? (
          <Pause size={15} aria-hidden fill="currentColor" />
        ) : (
          <Play size={15} aria-hidden fill="currentColor" />
        )}
        {playing
          ? labels.pause
          : assembly
            ? reverse
              ? labels.separate
              : labels.joinParts
            : labels.cycle}
      </button>
      <input
        ref={track}
        type="range"
        min="0"
        max="1000"
        defaultValue="0"
        disabled={!ready}
        aria-label={assembly ? labels.position : labels.timeline}
        title={assembly ? labels.position : labels.timeline}
        onChange={(event) => {
          setPlaying(false);
          const fraction = event.currentTarget.valueAsNumber / 1000;
          progress.current = fraction;
          if (assembly) setReverse(fraction >= 1);
          animate.current?.(fraction);
        }}
      />
    </div>
  );
}
