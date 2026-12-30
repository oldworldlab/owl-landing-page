import "server-only";
import { notFound } from "next/navigation";
import { LOCALES } from "@/config/site";

export type Research = typeof import("@/messages/research/en.json");

const translations = {
  en: () => import("@/messages/research/en.json"),
  de: () => import("@/messages/research/de.json"),
  es: () => import("@/messages/research/es.json"),
  ru: () => import("@/messages/research/ru.json"),
  ja: () => import("@/messages/research/ja.json"),
  zh: () => import("@/messages/research/zh.json"),
  fr: () => import("@/messages/research/fr.json"),
};

export async function getResearch(lang: string): Promise<Research> {
  const locale = LOCALES.find((code) => code === lang);
  if (!locale) notFound();
  return (await translations[locale]()).default;
}
