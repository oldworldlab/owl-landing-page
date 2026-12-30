import { getDictionary } from "../dictionaries";
import { JsonLd } from "@/components/seo/json-ld";
import { ServicesOverview } from "@/components/sections/services/services-overview";
import { ContactTeaser } from "@/components/sections/contact/contact-teaser";
import { absoluteUrl, siteConfig } from "@/config/site";
import { pageMetadata, type PageProps } from "@/lib/metadata";

export const generateMetadata = pageMetadata("services");

export default async function ServicesPage({ params }: PageProps) {
  const { lang } = await params;
  const dict = await getDictionary(lang);
  const provider = {
    "@type": "Organization",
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
            ...dict.services.items,
            dict.services.simulation,
          ].map((item, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Service",
              name: item.title,
              description: item.description,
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
      </header>
      <ServicesOverview lang={lang} dictionary={dict} />
      <ContactTeaser lang={lang} contact={dict.contact} />
    </>
  );
}
