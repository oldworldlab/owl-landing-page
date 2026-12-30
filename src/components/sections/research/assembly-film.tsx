"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight, Box, Play, X } from "lucide-react";
import type { Workshop } from "@/lib/workshop";
import {
  assemblyFilm,
  productIds,
  studyDuration,
  studyOffset,
  studySeconds,
  workshopAnchor,
  workshopImage,
  type ProductId,
} from "@/data/workshop";
import "./assembly-film.css";

type FilmLabels = Pick<
  Workshop,
  | "films"
  | "assembly"
  | "close"
  | "products"
  | "reel"
  | "reelAlt"
  | "trace"
  | "productLabel"
>;
type Props = {
  watch?: string;
  labels: FilmLabels;
} & (
  | { guide: string; explore?: never }
  | { explore: (id: ProductId) => void; guide?: never }
);

// Keep the file and player out of the initial page load. The link works without JS.
export function AssemblyFilm({ labels: w, guide, explore, watch }: Props) {
  const [active, setActive] = useState(false);
  const [failed, setFailed] = useState(false);
  const [current, setCurrent] = useState<ProductId>("drive");
  const modal = useRef<HTMLDialogElement>(null);
  const movie = useRef<HTMLVideoElement>(null);
  const title = useId();
  useEffect(() => {
    if (!active) return;
    const player = modal.current;
    const previous = document.activeElement;
    player?.showModal();
    return () => {
      player?.close();
      if (previous instanceof HTMLElement)
        previous.focus({ preventScroll: true });
    };
  }, [active]);
  function jump(id: ProductId) {
    const player = movie.current;
    if (!player) return;
    player.currentTime = studyOffset(id);
    setCurrent(id);
    player.play().catch(() => {
      /* Native controls remain available. */
    });
  }
  function stop() {
    movie.current?.pause();
    modal.current?.close();
    setActive(false);
  }

  return (
    <>
      <a
        href={watch ?? assemblyFilm}
        className="study-play"
        onClick={(e) => {
          if (
            e.ctrlKey ||
            e.metaKey ||
            e.shiftKey ||
            e.altKey ||
            typeof HTMLDialogElement === "undefined" ||
            !HTMLDialogElement.prototype.showModal
          )
            return;
          e.preventDefault();
          setCurrent("drive");
          setFailed(false);
          setActive(true);
        }}
      >
        <Play size={17} fill="currentColor" aria-hidden />
        {w.reel} <time dateTime={`PT${studyDuration}S`}>0:{studyDuration}</time>
      </a>
      {active && (
        <dialog
          className="study-film"
          aria-labelledby={title}
          ref={modal}
          onClose={() => setActive(false)}
          onClick={(e) => {
            if (e.target === modal.current) stop();
          }}
        >
          <div className="study-head">
            <h3 id={title}>{w.reel}</h3>
            {watch && (
              <a
                className="film-page-link"
                aria-label={w.films.page}
                title={w.films.page}
                href={watch + "?t=" + studyOffset(current)}
              >
                <ArrowUpRight aria-hidden size={21} />
              </a>
            )}
            <button
              type="button"
              aria-label={w.close}
              title={w.close}
              onClick={stop}
            >
              <X size={21} aria-hidden />
            </button>
          </div>
          {active && !failed && (
            <video
              ref={movie}
              aria-label={w.reelAlt}
              poster={workshopImage("drive")}
              src={assemblyFilm}
              controls
              muted
              playsInline
              autoPlay
              onTimeUpdate={(e) => {
                const index = Math.min(
                  productIds.length - 1,
                  Math.floor(e.currentTarget.currentTime / studySeconds),
                );
                setCurrent(productIds[index]);
              }}
              onError={() => setFailed(true)}
            />
          )}
          {failed && (
            <div className="study-error">
              <p>{w.reelAlt}</p>
              <a href={assemblyFilm}>
                {w.reel} · MP4 <ArrowUpRight size={17} aria-hidden />
              </a>
            </div>
          )}
          {active && (
            <div className="study-bottom">
              <div
                className="study-bar"
                role="group"
                aria-label={w.productLabel}
              >
                {productIds.map((id) => (
                  <button
                    type="button"
                    key={id}
                    aria-pressed={id === current}
                    onClick={() => (failed ? setCurrent(id) : jump(id))}
                  >
                    {w.products[id][0]}
                  </button>
                ))}
              </div>
              {explore ? (
                <button
                  type="button"
                  className="study-link"
                  onClick={() => {
                    stop();
                    explore(current);
                  }}
                >
                  <Box size={18} aria-hidden />
                  {w.assembly}
                </button>
              ) : (
                <a
                  className="study-link"
                  href={guide + "#" + workshopAnchor(current)}
                  onClick={stop}
                >
                  {w.trace} <ArrowUpRight size={18} aria-hidden />
                </a>
              )}
            </div>
          )}
        </dialog>
      )}
    </>
  );
}
