import "server-only";
import { notFound } from "next/navigation";
import { LOCALES } from "@/config/site";

export type Workshop = typeof import("@/messages/workshop/en.json");

const translations = {
  en: () => import("@/messages/workshop/en.json"),
  de: () => import("@/messages/workshop/de.json"),
  es: () => import("@/messages/workshop/es.json"),
  ru: () => import("@/messages/workshop/ru.json"),
  ja: () => import("@/messages/workshop/ja.json"),
  zh: () => import("@/messages/workshop/zh.json"),
  fr: () => import("@/messages/workshop/fr.json"),
};

export async function getWorkshop(lang: string): Promise<Workshop> {
  const locale = LOCALES.find((code) => code === lang);
  if (!locale) notFound();
  return (await translations[locale]()).default;
}
