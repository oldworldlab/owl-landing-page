import { ArrowUpRight, Plus } from "lucide-react";
import { getDictionary } from "../dictionaries";
import { JsonLd } from "@/components/seo/json-ld";
import { CopyButton } from "@/components/ui/copy-button";
import {
  absoluteUrl,
  CONTACT_EMAIL,
  contactMailto,
  siteConfig,
} from "@/config/site";
import { pageMetadata, type PageProps } from "@/lib/metadata";

export const generateMetadata = pageMetadata("contact");

export default async function ContactPage({ params }: PageProps) {
  const { lang } = await params;
  const { nav, contact } = await getDictionary(lang);
  return (
    <>
      <JsonLd
        id="contact-structured-data"
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: contact.title,
          description: contact.intro,
          url: absoluteUrl(`/${lang}/contact`),
          mainEntity: {
            "@type": "Organization",
            name: siteConfig.name,
            url: siteConfig.url,
            email: CONTACT_EMAIL,
          },
        }}
      />
      <div className="wrap inquiry">
        <header className="page-intro">
          <div className="kicker">{nav.contact}</div>
          <h1>
            {contact.title}
            <span className="hot">.</span>
          </h1>
          <p>{contact.intro}</p>
          <div className="actions">
            <a className="btn btn-orange" href={contactMailto(contact.subject)}>
              {CONTACT_EMAIL}
              <ArrowUpRight />
            </a>
            <CopyButton text={CONTACT_EMAIL} nav={nav} />
          </div>
        </header>
        <section className="checklist">
          <h2>{contact.include}</h2>
          <ol>
            {contact.details.map((detail, i) => (
              <li key={detail}>
                <span className="mono">0{i + 1}</span>
                {detail}
              </li>
            ))}
          </ol>
        </section>
      </div>
      <section className="wrap section faq">
        <h2>{contact.faq}</h2>
        <div>
          {contact.items.map(({ q, a }, i) => (
            <details key={q} open={i === 0}>
              <summary>
                {q}
                <Plus />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
