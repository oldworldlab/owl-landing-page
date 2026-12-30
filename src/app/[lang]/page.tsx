import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Box } from "lucide-react";
import { AssemblyFilm } from "@/components/sections/research/assembly-film";
import { getWorkshop } from "@/lib/workshop";
import { cellPath } from "@/data/research";
import {
  filmPath,
  productIds,
  workshopAnchor,
  workshopImage,
} from "@/data/workshop";
import { getDictionary } from "./dictionaries";
import { JsonLd } from "@/components/seo/json-ld";
import { Hero } from "@/components/sections/hero";
import { TopicIndex } from "@/components/sections/research/topic-index";
import { Benefits } from "@/components/sections/benefits";
import { BlogOverview } from "@/components/sections/blog/blog-overview";
import { ContactTeaser } from "@/components/sections/contact/contact-teaser";
import { absoluteUrl, artwork, capabilities, siteConfig } from "@/config/site";
import { pageMetadata, type PageProps } from "@/lib/metadata";

export const generateMetadata = pageMetadata("home");

export default async function Home({ params }: PageProps) {
  const { lang } = await params;
  const [dict, workshop] = await Promise.all([
    getDictionary(lang),
    getWorkshop(lang),
  ]);
  const { assembly, close, products, productLabel, reel, reelAlt, trace } =
    workshop;
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": absoluteUrl("/#organization"),
    name: siteConfig.name,
    url: siteConfig.url,
    logo: absoluteUrl("/owl_dark.png"),
    email: siteConfig.email,
    foundingDate: siteConfig.founded,
    founder: {
      "@type": "Person",
      name: siteConfig.founder,
      url: siteConfig.founderUrl,
      sameAs: [siteConfig.founderX],
    },
    description: dict.meta.description,
    sameAs: siteConfig.sameAs,
  };
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteConfig.url,
    inLanguage: lang,
    image: absoluteUrl(artwork.robotics),
    publisher: { "@id": organization["@id"] },
  };
  return (
    <>
      <JsonLd id="home-structured-data" data={[organization, website]} />
      <Hero
        lang={lang}
        hero={dict.hero}
        workshop={{
          label: workshop.jump,
          href: `/${lang}${cellPath}#workshop`,
        }}
        nav={dict.nav}
        labels={dict.services.items.map(({ name, caption }, index) => ({
          name,
          caption,
          alt: dict.images[capabilities[index].imageKey],
        }))}
      />
      <Benefits lang={lang} services={dict.services} />
      <section className="floor-intro">
        <div className="wrap">
          <div>
            <div className="kicker">{workshop.eyebrow}</div>
            <h2>
              {workshop.title}
              <span className="hot">.</span>
            </h2>
            <p>{workshop.intro}</p>
            <Link
              className="btn btn-orange"
              href={`/${lang}${cellPath}#workshop`}
              prefetch={false}
            >
              {workshop.jump}
              <ArrowUpRight aria-hidden />
            </Link>
          </div>
          <Link
            className="floor-picture"
            href={`/${lang}${cellPath}#workshop`}
            prefetch={false}
          >
            <Image
              src={workshopImage("floor")}
              alt={workshop.floorAlt}
              width={2336}
              height={1314}
              sizes="(max-width: 840px) 100vw, (max-width: 1750px) 57vw, 950px"
              fetchPriority="low"
            />
          </Link>
          <div className="sample-builds">
            <div className="sample-title">
              <h3>{workshop.routes}</h3>
              <div className="sample-actions">
                <AssemblyFilm
                  watch={"/" + lang + filmPath("assembly-studies")}
                  guide={`/${lang}${cellPath}`}
                  labels={{
                    films: workshop.films,
                    assembly,
                    close,
                    products,
                    productLabel,
                    reel,
                    reelAlt,
                    trace,
                  }}
                />
                <Link href={`/${lang}${cellPath}#builds`} prefetch={false}>
                  <Box size={18} aria-hidden />
                  {workshop.assembly}
                  <ArrowUpRight size={17} aria-hidden />
                </Link>
              </div>
            </div>
            <div className="sample-links">
              {productIds.map((id) => (
                <Link
                  key={id}
                  href={`/${lang}${cellPath}#${workshopAnchor(id)}`}
                  prefetch={false}
                >
                  <Image
                    src={workshopImage(id)}
                    alt=""
                    width={1760}
                    height={990}
                    sizes="(max-width: 660px) 46vw, (max-width: 1750px) 23vw, 414px"
                    quality={87}
                  />
                  <span>
                    {workshop.products[id][0]}
                    <ArrowUpRight aria-hidden />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
      <div id="research">
        <TopicIndex lang={lang} />
        <BlogOverview lang={lang} blog={dict.blog} featured />
      </div>
      <ContactTeaser lang={lang} contact={dict.contact} />
    </>
  );
}
