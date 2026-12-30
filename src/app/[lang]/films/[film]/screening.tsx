"use client";

import Image from "next/image";
import { ArrowUpRight, Download } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CopyButton } from "@/components/ui/copy-button";
import type { Dictionary } from "../../dictionaries";
import type { WorkshopFilm } from "@/lib/workshop-films";
import type { Workshop } from "@/lib/workshop";

type Props = {
  film: WorkshopFilm;
  labels: Workshop["films"];
  nav: Dictionary["nav"];
  guide: string;
  canonical: string;
  explore: string;
  unavailable: string;
};

const elapsed = (t: number) => "0:" + String(Math.floor(t)).padStart(2, "0");

function position(film: WorkshopFilm, time: number) {
  let n = 0;
  while (
    n + 1 < film.chapters.length &&
    time + 0.001 >= film.chapters[n + 1].start
  )
    n++;
  return n;
}

export function Screening({
  film,
  labels,
  nav,
  guide,
  canonical,
  explore,
  unavailable,
}: Props) {
  const movie = useRef<HTMLVideoElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState(false);
  const current = film.chapters[active];

  // Leave playback in the visitor's hands, including on a shared chapter link.
  useEffect(() => {
    const player = movie.current;
    const time = Number(new URL(window.location.href).searchParams.get("t"));
    if (!player || !Number.isFinite(time) || time <= 0 || time >= film.duration)
      return;
    const seek = () => {
      player.currentTime = time;
      setActive(position(film, time));
    };
    if (player.readyState >= 1) seek();
    else {
      player.addEventListener("loadedmetadata", seek, { once: true });
      player.preload = "metadata";
      player.load();
    }
    return () => player.removeEventListener("loadedmetadata", seek);
  }, [film]);

  // Reveal a chapter inside its own list without moving the page or keyboard focus.
  useEffect(() => {
    const rail = list.current;
    const item = rail?.children.item(active);
    if (!rail || !item || rail.querySelector(":focus-visible")) return;
    const a = rail.getBoundingClientRect();
    const b = item.getBoundingClientRect();
    if (b.top < a.top || b.bottom > a.bottom)
      rail.scrollTop += b.top - a.top - (a.height - b.height) / 2;
    if (b.left < a.left || b.right > a.right)
      rail.scrollLeft += b.left - a.left - (a.width - b.width) / 2;
  }, [active]);

  return (
    <div className="screening">
      <div className="watch-player">
        <video
          controls
          muted
          playsInline
          preload="none"
          width={film.width}
          height={film.height}
          ref={movie}
          src={film.src}
          poster={film.poster}
          aria-label={film.description}
          onTimeUpdate={(e) =>
            setActive(position(film, e.currentTarget.currentTime))
          }
          onError={() => setFailed(true)}
        />
        {failed && <p role="status">{unavailable}</p>}
      </div>
      <nav className="watch-rail" aria-label={labels.chapters}>
        <div className="mono">
          {labels.chapters} <span>{elapsed(Math.round(film.duration))}</span>
        </div>
        <ol ref={list}>
          {film.chapters.map(({ start, title, image, alt }, i) => (
            <li key={start}>
              <a
                href={"?t=" + start}
                aria-current={i === active ? "time" : undefined}
                onClick={(e) => {
                  const player = movie.current;
                  if (
                    !player ||
                    e.metaKey ||
                    e.ctrlKey ||
                    e.shiftKey ||
                    e.altKey
                  )
                    return;
                  e.preventDefault();
                  setActive(i);
                  const url = new URL(window.location.href);
                  url.searchParams.set("t", String(start));
                  window.history.replaceState(window.history.state, "", url);
                  player.currentTime = start;
                  void player.play().catch(() => {
                    /* Native controls stay available. */
                  });
                }}
              >
                <Image
                  src={image}
                  alt={alt}
                  width={144}
                  height={81}
                  sizes="84px"
                />
                <span>
                  <time dateTime={"PT" + start + "S"}>{elapsed(start)}</time>
                  {title}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="watch-caption">
        <div>
          <h2>{current.title}</h2>
          <p>{current.description}</p>
          <a className="text-action" href={guide + "#" + current.anchor}>
            {explore} <ArrowUpRight aria-hidden />
          </a>
        </div>
        <div className="watch-share">
          <CopyButton text={canonical + "?t=" + current.start} nav={nav} />
          <a className="text-action" href={film.src} download>
            <Download aria-hidden /> MP4
          </a>
        </div>
      </div>
    </div>
  );
}
