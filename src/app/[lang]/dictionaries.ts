import "server-only";
import { notFound } from "next/navigation";
import { LOCALES, type Locale } from "@/config/site";

export type Dictionary = typeof import("@/messages/en.json");
const dictionaries = {
  en: () => import("@/messages/en.json"),
  de: () => import("@/messages/de.json"),
  es: () => import("@/messages/es.json"),
  ru: () => import("@/messages/ru.json"),
  ja: () => import("@/messages/ja.json"),
  zh: () => import("@/messages/zh.json"),
  fr: () => import("@/messages/fr.json"),
};

export async function getDictionary(locale: string): Promise<Dictionary> {
  const code = LOCALES.find((lang) => lang === locale);
  if (!code) notFound();
  return (await dictionaries[code as Locale]()).default;
}
