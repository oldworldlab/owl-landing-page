import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight, Play } from "lucide-react";
import { getDictionary } from "../../dictionaries";
import { absoluteUrl, localizedLanguages, siteConfig } from "@/config/site";
import { filmIds, filmPath } from "@/data/workshop";
import { cellPath } from "@/data/research";
import { JsonLd } from "@/components/seo/json-ld";
import { getResearch } from "@/lib/research";
import { getWorkshop } from "@/lib/workshop";
import { filmDetails, videoSchema } from "@/lib/workshop-films";
import { Screening } from "./screening";
import "./watch.css";

type Props = { params: Promise<{ lang: string; film: string }> };

export function generateStaticParams() {
  return filmIds.map((film) => ({ film }));
}

async function getFilm({ params }: Props) {
  const { lang, film: slug } = await params;
  const id = filmIds.find((key) => key === slug);
  if (!id) notFound();
  const w = await getWorkshop(lang);
  const route = filmPath(id);
  const canonical = absoluteUrl("/" + lang + route);
  return { lang, id, route, canonical, w, film: filmDetails(w, id) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { route, canonical, film } = await getFilm(props);
  const { title, description, alt, width, height } = film;
  const images = [{ url: absoluteUrl(film.poster), alt }];
  return {
    title,
    description,
    alternates: { canonical, languages: localizedLanguages(route) },
    openGraph: {
      type: "video.other",
      title: title + " | " + siteConfig.name,
      description,
      url: canonical,
      siteName: siteConfig.name,
      images,
      videos: [
        { url: absoluteUrl(film.src), type: "video/mp4", width, height },
      ],
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function WatchPage(props: Props) {
  const { lang, id, w, film, canonical } = await getFilm(props);
  const [{ nav }, { cell }] = await Promise.all([
    getDictionary(lang),
    getResearch(lang),
  ]);
  const guide = "/" + lang + cellPath;
  const other = id === "workshop-tour" ? "assembly-studies" : "workshop-tour";
  const next = filmDetails(w, other);
  return (
    <>
      <JsonLd
        id="film-structured-data"
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": canonical,
          url: canonical,
          name: film.title,
          description: film.description,
          image: absoluteUrl(film.poster),
          inLanguage: lang,
          publisher: {
            "@type": "Organization",
            "@id": absoluteUrl("/#organization"),
            name: siteConfig.name,
            url: siteConfig.url,
            logo: absoluteUrl("/owl_dark.png"),
          },
          mainEntity: videoSchema(w, lang, id),
        }}
      />
      <article className="watch">
        <div className="wrap">
          <div className="watch-header">
            <a className="kicker" href={guide + "#workshop"}>
              {w.eyebrow}
            </a>
            <h1>
              {film.title}
              <span className="hot">.</span>
            </h1>
          </div>
          <Screening
            film={film}
            labels={w.films}
            nav={{ ...nav, copy: w.films.copy }}
            guide={guide}
            canonical={canonical}
            explore={w.jump}
            unavailable={w.unavailable}
          />
          <div className="watch-footer">
            <a className="text-action" href={"/" + lang + filmPath(other)}>
              <Play size={18} aria-hidden fill="currentColor" />
              {next.title}
              <span className="mono">0:{Math.round(next.duration)}</span>
            </a>
            <a className="btn btn-orange" href={guide + "#brief"}>
              {cell.brief}
              <ArrowUpRight aria-hidden />
            </a>
          </div>
        </div>
      </article>
    </>
  );
}
