import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { Dictionary } from "@/app/[lang]/dictionaries";

export function ContactTeaser({
  lang,
  contact,
}: {
  lang: string;
  contact: Dictionary["contact"];
}) {
  return (
    <section className="contact-band">
      <div className="wrap">
        <h2>{contact.prompt}</h2>
        <Link href={`/${lang}/contact`} className="btn btn-orange">
          {contact.title}
          <ArrowUpRight />
        </Link>
      </div>
    </section>
  );
}
