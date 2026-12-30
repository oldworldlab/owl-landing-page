import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { CONTACT_EMAIL, siteConfig } from "@/config/site";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { Logo } from "./logo";

export function Footer({
  lang,
  nav,
}: {
  lang: string;
  nav: Dictionary["nav"];
}) {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-top">
          <Logo lang={lang} />
          <div className="footer-links">
            {(["services", "blog", "about", "contact"] as const).map((key) => (
              <Link key={key} href={`/${lang}/${key}`}>
                {nav[key]}
              </Link>
            ))}
          </div>
          <a href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
            <ArrowUpRight />
          </a>
        </div>
        <div className="footer-low">
          <span>© {new Date().getFullYear()} Old World Labs</span>
          <div className="footer-links">
            <a href={siteConfig.founderUrl}>Nick Liverman</a>
            <a href="https://www.youtube.com/@oldworldlabs">YouTube</a>
            <a href="https://www.linkedin.com/company/old-world-labs">
              LinkedIn
            </a>
            <a
              href={siteConfig.founderX}
              aria-label={`X (${siteConfig.founder})`}
            >
              X
            </a>
          </div>
          <a href="#page-top">
            {nav.top}
            <ArrowUp />
          </a>
        </div>
      </div>
    </footer>
  );
}
