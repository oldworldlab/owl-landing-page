"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { useGallerySwipe } from "./use-gallery-swipe";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { artwork, capabilities } from "@/config/site";

interface HeroProps {
  lang: string;
  hero: Dictionary["hero"];
  nav: Dictionary["nav"];
  workshop: { label: string; href: string };
  labels: { name: string; caption: string; alt: string }[];
}

export function Hero({ lang, hero, nav, labels, workshop }: HeroProps) {
  const [active, setActive] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const slides = capabilities
    .map(({ id, imageKey }, i) => ({ id, imageKey, ...labels[i] }))
    .sort((a, b) => Number(b.id === "robotics") - Number(a.id === "robotics"));
  const step = (amount: number) =>
    setActive((index) => (index + amount + slides.length) % slides.length);
  const swipe = useGallerySwipe(step);
  const selected = slides[active];
  const showWorkshop = selected.id === "robotics";
  const target = `/${lang}/services#${selected.id}`;

  return (
    <section className="hero">
      <div className="hero-stage" {...swipe}>
        <div className="hero-art" data-active={selected.imageKey}>
          {slides.map(
            ({ imageKey, id, alt }, i) =>
              (i === 0 || loaded || i === active) && (
                <Image
                  key={id}
                  src={artwork[imageKey]}
                  alt={i === active ? alt : ""}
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
              <Link
                className="btn btn-orange"
                prefetch={false}
                href={showWorkshop ? workshop.href : target}
              >
                {showWorkshop ? workshop.label : hero.primary}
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
          {slides.map(({ name }, i) => (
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
