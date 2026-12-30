"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useRef, useState } from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { artwork, capabilities } from "@/config/site";

interface HeroProps {
  lang: string;
  hero: Dictionary["hero"];
  nav: Dictionary["nav"];
  labels: { name: string; caption: string; alt: string }[];
}

export function Hero({ lang, hero, nav, labels }: HeroProps) {
  const [active, setActive] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const step = (amount: number) =>
    setActive((index) => (index + amount + labels.length) % labels.length);
  const selected = labels[active];
  const target = `/${lang}/services#${capabilities[active].id}`;

  return (
    <section className="hero">
      <div
        className="hero-stage"
        onTouchStart={(e) => {
          const touch = e.touches[0];
          start.current =
            e.touches.length === 1
              ? { x: touch.clientX, y: touch.clientY }
              : null;
        }}
        onTouchEnd={(e) => {
          if (!start.current) return;
          const touch = e.changedTouches[0];
          const dx = touch.clientX - start.current.x;
          const dy = touch.clientY - start.current.y;
          if (Math.abs(dx) > Math.max(55, Math.abs(dy) * 1.5))
            step(dx < 0 ? 1 : -1);
          start.current = null;
        }}
      >
        <div className="hero-art" data-active={active}>
          {capabilities.map(
            ({ imageKey, id }, i) =>
              (i === 0 || loaded || i === active) && (
                <Image
                  key={id}
                  src={artwork[imageKey]}
                  alt={i === active ? labels[i].alt : ""}
                  aria-hidden={i !== active}
                  fill
                  priority={i === 0}
                  fetchPriority={i === 0 ? "high" : "low"}
                  onLoad={i === 0 ? () => setLoaded(true) : undefined}
                  sizes="(max-width: 740px) 110vw, (max-width: 1800px) 69vw, 1400px"
                  className={i === active ? "visible-art" : ""}
                  quality={88}
                />
              ),
          )}
        </div>
        <div className="wrap hero-body">
          <div className="hero-copy">
            <div className="kicker">{hero.eyebrow}</div>
            <h1>
              {hero.line1}
              <br />
              {hero.line2}
              <span className="hot">.</span>
            </h1>
            <p>{hero.description}</p>
            <div className="actions">
              <Link className="btn btn-orange" href={target}>
                {hero.primary}
                <ArrowRight />
              </Link>
              <a href="#research" className="text-action">
                {hero.secondary}
                <ArrowDown />
              </a>
            </div>
          </div>
          <div className="hero-caption" aria-live="polite" aria-atomic="true">
            <Link href={target}>
              <span>{hero.render}</span>
              {selected.caption}
              <ArrowUpRight />
            </Link>
          </div>
        </div>
      </div>
      <div className="wrap hero-selector">
        <div className="hero-options">
          {labels.map(({ name }, i) => (
            <button
              type="button"
              key={name}
              aria-pressed={active === i}
              onClick={() => setActive(i)}
            >
              <span className="mono">0{i + 1}</span>
              <span>{name}</span>
            </button>
          ))}
        </div>
        <div className="arrows">
          <button
            type="button"
            className="icon ring-button"
            aria-label={nav.prev}
            onClick={() => step(-1)}
          >
            <ArrowLeft />
          </button>
          <button
            type="button"
            className="icon ring-button"
            aria-label={nav.next}
            onClick={() => step(1)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}
