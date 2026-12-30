import { ArrowDown } from "lucide-react";
import { getDictionary } from "../dictionaries";
import { JsonLd } from "@/components/seo/json-ld";
import { topics, topicPath, cellPath } from "@/data/research";
import { getResearch } from "@/lib/research";
import { TopicIndex } from "@/components/sections/research/topic-index";
import { ServicesOverview } from "@/components/sections/services/services-overview";
import { ContactTeaser } from "@/components/sections/contact/contact-teaser";
import { absoluteUrl, capabilities, siteConfig } from "@/config/site";
import { pageMetadata, type PageProps } from "@/lib/metadata";

export const generateMetadata = pageMetadata("services");

export default async function ServicesPage({ params }: PageProps) {
  const { lang } = await params;
  const [dict, copy] = await Promise.all([
    getDictionary(lang),
    getResearch(lang),
  ]);
  const provider = {
    "@type": "Organization",
    "@id": absoluteUrl("/#organization"),
    name: siteConfig.name,
    url: siteConfig.url,
    email: siteConfig.email,
  };
  return (
    <>
      <JsonLd
        id="services-structured-data"
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: dict.meta.services,
          url: absoluteUrl(`/${lang}/services`),
          itemListElement: [
            ...dict.services.items.map((item, i) => ({
              title: item.title,
              description: item.description,
              url: absoluteUrl(
                `/${lang}${capabilities[i].id === "robotics" ? cellPath : "/services#" + capabilities[i].id}`,
              ),
            })),
            dict.services.simulation,
            ...topics
              .filter((topic) => topic.key !== "automation")
              .map((topic) => ({
                title: copy[topic.key].title,
                description: copy[topic.key].summary,
                url: absoluteUrl(`/${lang}${topicPath(topic)}`),
              })),
          ].map((item, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Service",
              name: item.title,
              description: item.description,
              url: "url" in item ? item.url : undefined,
              provider,
            },
          })),
        }}
      />
      <header className="page-intro wrap">
        <div className="kicker">{dict.nav.services}</div>
        <h1>
          {dict.services.title}
          <span className="hot">.</span>
        </h1>
        <p>{dict.services.intro}</p>
        <a href="#rd" className="text-action rd-jump">
          {copy.topicsTitle} <ArrowDown aria-hidden />
        </a>
      </header>
      <ServicesOverview lang={lang} dictionary={dict} />
      <TopicIndex lang={lang} />
      <ContactTeaser lang={lang} contact={dict.contact} />
    </>
  );
}
