"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { Logo } from "./logo";
import { LanguageSwitcher } from "./actions/language-switcher";
import { ThemeToggle } from "./actions/theme-toggle";

interface HeaderProps {
  lang: string;
  nav: Dictionary["nav"];
}

export function Header({ nav, lang }: HeaderProps) {
  const current = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <header
      id="page-top"
      className="masthead"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onClick={(event) => {
        if ((event.target as Element).closest("a")) setOpen(false);
      }}
    >
      <div className="wrap mast-inner">
        <Logo lang={lang} />
        <div className="utilities">
          <LanguageSwitcher label={nav.language} lang={lang} />
          <ThemeToggle label={nav.theme} />
          <Link className="btn btn-light header-cta" href={`/${lang}/contact`}>
            {nav.start}
            <ArrowUpRight />
          </Link>
          <button
            ref={toggle}
            type="button"
            className="icon mobile-trigger"
            aria-label={open ? nav.close : nav.menu}
            aria-controls="main-nav"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <nav
          className="main-nav"
          id="main-nav"
          data-open={open}
          aria-label={nav.menu}
        >
          {(["services", "blog", "about", "contact"] as const).map((key) => {
            const href = `/${lang}/${key}`;
            return (
              <Link
                key={key}
                href={href}
                aria-current={
                  current === href || current.startsWith(href + "/")
                    ? "page"
                    : undefined
                }
              >
                {nav[key]}
                <ArrowUpRight />
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
