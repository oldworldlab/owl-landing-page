import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  ScanLine,
} from "lucide-react";
import { getDictionary } from "../../dictionaries";
import {
  absoluteUrl,
  contactMailto,
  localizedLanguages,
  siteConfig,
} from "@/config/site";
import { JsonLd } from "@/components/seo/json-ld";
import { CopyButton } from "@/components/ui/copy-button";
import { PrintGuide } from "@/components/ui/print-guide";
import { TopicIndex } from "@/components/sections/research/topic-index";
import { Schematic } from "@/components/sections/research/schematic";
import { GeometryCalculator } from "@/components/sections/research/geometry-calculator";
import { ThroughputCalculator } from "@/components/sections/research/calculator";
import { getResearch } from "@/lib/research";
import { getPostMetadata } from "@/lib/blog";
import { topicPath, topics } from "@/data/research";
import { blogPosts, postPath } from "@/data/blogPosts";
import { WorkshopExplorer } from "@/components/sections/research/workshop";
import { videoSchema } from "@/lib/workshop-films";
import { getWorkshop } from "@/lib/workshop";
import {
  productIds,
  stationIds,
  workshopAnchor,
  workshopImage,
} from "@/data/workshop";
import "./guide.css";
import "./workshop.css";
import "./workshop-sketch.css";

interface GuideProps {
  params: Promise<{ lang: string; topic: string }>;
}

export function generateStaticParams() {
  return topics.map(({ slug }) => ({ topic: slug }));
}

function findTopic(slug: string) {
  const result = topics.find((item) => item.slug === slug);
  if (!result) notFound();
  return result;
}

export async function generateMetadata({
  params,
}: GuideProps): Promise<Metadata> {
  const { lang, topic: slug } = await params;
  const topic = findTopic(slug);
  const {
    meta: title,
    description,
    alt,
  } = (await getResearch(lang))[topic.key];
  const route = topicPath(topic);
  const canonical = absoluteUrl(`/${lang}${route}`);
  const image = absoluteUrl(topic.image);
  return {
    title,
    description,
    alternates: { canonical, languages: localizedLanguages(route) },
    openGraph: {
      type: "website",
      title: `${title} | ${siteConfig.name}`,
      description,
      url: canonical,
      siteName: siteConfig.name,
      images: [
        {
          url: image,
          alt,
          width: topic.key === "automation" ? 1800 : 1760,
          height: topic.key === "automation" ? 1386 : 1355,
          type: "image/webp",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: image, alt }],
    },
  };
}

export default async function ResearchGuide({ params }: GuideProps) {
  const { lang, topic: slug } = await params;
  const topic = findTopic(slug);
  const post = blogPosts.find((item) => item.id === topic.article);
  const [guide, dict, workshop] = await Promise.all([
    getResearch(lang),
    getDictionary(lang),
    topic.key === "automation" ? getWorkshop(lang) : undefined,
  ]);
  const article = post && (await getPostMetadata(post.id, lang));
  const text = guide[topic.key];
  const url = absoluteUrl(`/${lang}${topicPath(topic)}`);
  const steps = [
    { name: siteConfig.name, path: `/${lang}` },
    { name: dict.nav.services, path: `/${lang}/services` },
    { name: text.title, path: `/${lang}${topicPath(topic)}` },
  ];
  const organization = {
    "@type": "Organization",
    "@id": absoluteUrl("/#organization"),
    name: siteConfig.name,
    url: siteConfig.url,
    logo: absoluteUrl("/owl_dark.png"),
  };
  const tool =
    topic.key === "automation" ? guide.calc : guide.geometry[topic.key];
  const cell = topic.key === "automation" ? guide.cell : undefined;
  const action = cell?.brief ?? guide.brief;
  const handout = `/tools/workshop-${lang}.pdf`;
  const brief = [text.title, ...text.prompts].join("\r\n\r\n");
  const email = `${contactMailto(text.title)}&body=${encodeURIComponent(brief)}`;
  return (
    <>
      <JsonLd
        id="guide-structured-data"
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              "@id": url,
              url,
              name: text.title,
              description: text.description,
              inLanguage: lang,
              image: absoluteUrl(topic.image),
              primaryImageOfPage: absoluteUrl(topic.image),
              publisher: organization,
              ...(workshop && {
                video: videoSchema(workshop, lang, "workshop-tour"),
                hasPart: {
                  "@type": "ImageGallery",
                  "@id": url + "#workshop",
                  url: url + "#workshop",
                  name: workshop.title,
                  description: workshop.intro,
                  subjectOf: {
                    "@type": "DigitalDocument",
                    name: workshop.title + " · " + workshop.handout,
                    encodingFormat: "application/pdf",
                    inLanguage: lang,
                    url: absoluteUrl(handout),
                  },
                  inLanguage: lang,
                  video: videoSchema(workshop, lang, "assembly-studies"),
                  image: [
                    {
                      "@type": "ImageObject",
                      contentUrl: absoluteUrl(workshopImage("floor")),
                      caption: workshop.floorAlt,
                    },
                    ...stationIds.map((id) => ({
                      "@type": "ImageObject",
                      url: url + "#" + workshopAnchor(id),
                      contentUrl: absoluteUrl(workshopImage(id)),
                      name: workshop.stations[id][0],
                      caption: workshop.stations[id][2],
                      description: workshop.stations[id][1],
                    })),
                    ...productIds.map((id) => ({
                      "@type": "ImageObject",
                      url: url + "#" + workshopAnchor(id),
                      contentUrl: absoluteUrl(workshopImage(id)),
                      name: workshop.products[id][0],
                      caption: workshop.products[id][2],
                    })),
                  ],
                },
              }),
              citation: [
                topic.source,
                topic.method,
                ...("optics" in topic ? [topic.optics.url] : []),
              ],
              breadcrumb: { "@id": url + "#breadcrumbs" },
              mainEntity: {
                "@type": "Service",
                "@id": url + "#research",
                name: text.title,
                serviceType: cell ? text.title : guide.topicsTitle,
                description: text.description,
                provider: { "@id": organization["@id"] },
                url,
              },
            },
            {
              "@type": "BreadcrumbList",
              "@id": url + "#breadcrumbs",
              itemListElement: steps.map(({ name, path }, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name,
                item: absoluteUrl(path),
              })),
            },
          ],
        }}
      />
      <article className="guide">
        <header className="guide-cover">
          <div className="wrap">
            <nav aria-label={guide.breadcrumb} className="guide-trail">
              {steps.map(({ name, path }, i) =>
                i === steps.length - 1 ? (
                  <span aria-current="page" key={path}>
                    {name}
                  </span>
                ) : (
                  <Link key={path} href={path}>
                    {name}
                    <ChevronRight aria-hidden />
                  </Link>
                ),
              )}
            </nav>
            <div className="guide-lead">
              <div>
                <div className="kicker">{cell?.area ?? guide.topicsTitle}</div>
                <h1>
                  {text.title}
                  <span className="hot">.</span>
                </h1>
                <p>{text.lead}</p>
                <div className="actions">
                  <a className="btn btn-orange" href="#brief">
                    {action}
                    <ArrowDown aria-hidden />
                  </a>
                  <a className="text-action" href="#calculator">
                    {tool.jump}
                    <ArrowDown aria-hidden />
                  </a>
                </div>
              </div>
              <figure>
                <div className="guide-photo">
                  <Image
                    src={topic.image}
                    alt={text.alt}
                    fill
                    priority
                    fetchPriority="high"
                    sizes="(max-width: 840px) 92vw, (max-width: 1720px) 42vw, 720px"
                    quality={87}
                  />
                  {workshop && (
                    <a href="#workshop" className="ws-enter">
                      <ScanLine aria-hidden />
                      {workshop.jump}
                      <ArrowDown size={18} aria-hidden />
                    </a>
                  )}
                </div>
                <figcaption className="mono">{dict.hero.render}</figcaption>
              </figure>
            </div>
          </div>
        </header>
        {workshop && (
          <WorkshopExplorer
            lang={lang}
            labels={workshop}
            action={action}
            handout={handout}
          />
        )}
        <section className="wrap section guide-pair">
          <div>
            <h2>{text.question}</h2>
            <p>{text.explanation}</p>
          </div>
          {topic.key === "automation" ? (
            <p className="shift-example">{text.example}</p>
          ) : (
            <Schematic
              topic={topic.key}
              labels={text.legend}
              caption={guide.diagram}
            />
          )}
          {topic.key !== "automation" && (
            <p className="guide-example">{text.example}</p>
          )}
        </section>
        {topic.key === "automation" ? (
          <ThroughputCalculator labels={guide.calc} lang={lang} />
        ) : (
          <GeometryCalculator
            key={topic.key}
            topic={topic.key}
            lang={lang}
            labels={guide.geometry[topic.key]}
            intro={guide.geometry.intro}
            reset={guide.calc.reset}
            js={guide.calc.js}
          />
        )}
        <section id="research" className="wrap section guide-study">
          <h2>{cell?.study ?? guide.study}</h2>
          <ol>
            {text.steps.map(([heading, detail], i) => (
              <li key={heading}>
                <span className="mono">0{i + 1}</span>
                <h3>{heading}</h3>
                <p>{detail}</p>
              </li>
            ))}
          </ol>
          <p className="guide-outcome">{text.outcome}</p>
        </section>
        <section className="tonal">
          <div className="wrap section guide-evidence">
            <h2>{guide.evidence}</h2>
            <div>
              <h3>{guide.record}</h3>
              <p>{text.record}</p>
              <a className="text-action" href={topic.source}>
                {dict.blog.references[topic.sourceLabel]}{" "}
                <ArrowUpRight aria-hidden />
              </a>
            </div>
            <div>
              <h3>{guide.method}</h3>
              <p>{text.method}</p>
              <div className="guide-methods">
                <a className="text-action" href={topic.method}>
                  {topic.institution}
                  <ArrowUpRight aria-hidden />
                </a>
                {"optics" in topic && (
                  <a
                    className="text-action"
                    href={topic.optics.url}
                    hrefLang="en"
                  >
                    {topic.optics.title}
                    <ArrowUpRight aria-hidden />
                  </a>
                )}
              </div>
            </div>
            {post && article && (
              <Link className="guide-note" href={`/${lang}${postPath(post)}`}>
                <span className="mono">{guide.note}</span>
                <span>{article.title}</span>
                <ArrowRight aria-hidden />
              </Link>
            )}
          </div>
        </section>
        <section id="brief" className="wrap section guide-brief">
          <div>
            <h2>{action}</h2>
            <p>{guide.briefIntro}</p>
            <a className="text-action" href={email}>
              {siteConfig.email}
              <ArrowUpRight aria-hidden />
            </a>
          </div>
          <div>
            <ol>
              {text.prompts.map((prompt, i) => (
                <li key={prompt}>
                  <span className="mono">0{i + 1}</span>
                  {prompt}
                </li>
              ))}
            </ol>
            <div className="actions">
              <a className="btn btn-orange" href={email}>
                {guide.draft}
                <ArrowUpRight aria-hidden />
              </a>
              <CopyButton nav={dict.nav} text={brief} />
              <PrintGuide label={guide.print} />
              <Link className="text-action" href={`/${lang}/contact`}>
                {dict.nav.contact}
                <ArrowRight aria-hidden />
              </Link>
            </div>
          </div>
        </section>
      </article>
      <TopicIndex lang={lang} related={topic.related} />
    </>
  );
}
