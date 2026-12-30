import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { getDictionary } from "../dictionaries";
import { JsonLd } from "@/components/seo/json-ld";
import { ContactTeaser } from "@/components/sections/contact/contact-teaser";
import { absoluteUrl, artwork, siteConfig } from "@/config/site";
import { references } from "@/data/blogPosts";
import { pageMetadata, type PageProps } from "@/lib/metadata";

export const generateMetadata = pageMetadata("about");

const records = [
  { year: 2012, href: siteConfig.founderUrl },
  { year: 2014, href: references[9] },
  { year: 2015, href: references[6] },
  { year: 2018, href: references[0] },
  { year: 2025, href: references[11] },
];

export default async function AboutPage({ params }: PageProps) {
  const { lang } = await params;
  const { nav, about, contact, blog, images } = await getDictionary(lang);
  return (
    <>
      <JsonLd
        id="about-organization"
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: about.title,
          description: about.intro,
          url: absoluteUrl(`/${lang}/about`),
          primaryImageOfPage: absoluteUrl(artwork.lab),
          mainEntity: {
            "@type": "Organization",
            name: siteConfig.name,
            url: siteConfig.url,
            foundingDate: siteConfig.founded,
            founder: {
              "@type": "Person",
              name: siteConfig.founder,
              url: siteConfig.founderUrl,
              sameAs: [siteConfig.founderX],
            },
            sameAs: siteConfig.sameAs,
          },
        }}
      />
      <div className="wrap about-intro">
        <header className="page-intro">
          <div className="kicker">{nav.about}</div>
          <h1>
            {about.title}
            <span className="hot">.</span>
          </h1>
          <p>{about.intro}</p>
          <div className="actions">
            <a className="text-action" href={siteConfig.founderUrl}>
              {about.founder}
              <ArrowUpRight />
            </a>
            <a className="text-action" href={references[2]}>
              {about.patents}
              <ArrowUpRight />
            </a>
          </div>
        </header>
        <figure className="about-art">
          <Image
            src={artwork.lab}
            priority
            fill
            alt={images.lab}
            sizes="(max-width: 740px) 90vw,44vw"
          />
        </figure>
      </div>
      <div className="tonal">
        <section className="wrap section history">
          <h2>{about.timeline}</h2>
          <ol>
            {records.map(({ year, href }, i) => (
              <li key={year}>
                <span className="mono">{year}</span>
                <div>
                  <p>{about.events[i]}</p>
                  <a className="text-action" href={href}>
                    {about.record}
                    <ArrowUpRight />
                  </a>
                  {year === 2018 && (
                    <a className="text-action" href={references[4]}>
                      {blog.references[4]}
                      <ArrowUpRight />
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
      <ContactTeaser lang={lang} contact={contact} />
    </>
  );
}
