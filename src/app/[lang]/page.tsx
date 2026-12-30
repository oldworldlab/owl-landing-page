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
  const dict = await getDictionary(lang);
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
    image: absoluteUrl(artwork.precision),
    publisher: { "@id": organization["@id"] },
  };
  return (
    <>
      <JsonLd id="home-structured-data" data={[organization, website]} />
      <Hero
        lang={lang}
        hero={dict.hero}
        nav={dict.nav}
        labels={dict.services.items.map(({ name, caption }, index) => ({
          name,
          caption,
          alt: dict.images[capabilities[index].imageKey],
        }))}
      />
      <Benefits lang={lang} services={dict.services} />
      <div id="research">
        <TopicIndex lang={lang} />
        <BlogOverview lang={lang} blog={dict.blog} featured />
      </div>
      <ContactTeaser lang={lang} contact={dict.contact} />
    </>
  );
}
