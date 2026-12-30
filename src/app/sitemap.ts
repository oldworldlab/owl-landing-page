import type { MetadataRoute } from "next";
import { publicRoutes } from "@/data/routes";
import { absoluteUrl, LOCALES, localizedLanguages } from "@/config/site";

const SITE_LAST_MODIFIED = new Date("2026-12-30");

export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.flatMap((route) =>
    LOCALES.map((locale) => ({
      url: absoluteUrl(`/${locale}${route}`),
      lastModified: SITE_LAST_MODIFIED,
      alternates: { languages: localizedLanguages(route) },
    })),
  );
}
