"use client";

import { Globe2, ChevronDown } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { LOCALES } from "@/config/site";

const languages = {
  en: "English",
  de: "Deutsch",
  es: "Español",
  ru: "Русский",
  ja: "日本語",
  zh: "中文",
  fr: "Français",
};

export function LanguageSwitcher({
  lang,
  label,
}: {
  lang: string;
  label: string;
}) {
  const path = usePathname();
  const router = useRouter();
  return (
    <label className="language">
      <Globe2 size={17} />
      <span aria-hidden>{lang.toUpperCase()}</span>
      <ChevronDown size={13} />
      <select
        aria-label={label}
        value={lang}
        onChange={(event) => {
          const url = path.replace(
            /^\/[a-z]{2}(?=\/|$)/,
            "/" + event.target.value,
          );
          router.push(url + window.location.search + window.location.hash);
        }}
      >
        {LOCALES.map((code) => (
          <option key={code} value={code} lang={code}>
            {languages[code]}
          </option>
        ))}
      </select>
    </label>
  );
}
