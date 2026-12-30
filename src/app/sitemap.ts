import type { MetadataRoute } from "next";
import { publicRoutes, routeImages } from "@/data/routes";
import { absoluteUrl, LOCALES, localizedLanguages } from "@/config/site";
import { filmIds, filmPath } from "@/data/workshop";
import { getWorkshop } from "@/lib/workshop";
import { filmDetails, filmDate } from "@/lib/workshop-films";

const SITE_LAST_MODIFIED = new Date("2026-12-30");

// This version of the sitemap serializer inserts video fields as XML text.
function xml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rows = await Promise.all(
    LOCALES.map(async (locale) => {
      const workshop = await getWorkshop(locale);
      return publicRoutes.map((route) => {
        const id = filmIds.find((key) => filmPath(key) === route);
        const film = id && filmDetails(workshop, id);
        return {
          url: absoluteUrl("/" + locale + route),
          lastModified: SITE_LAST_MODIFIED,
          images: routeImages.get(route)?.map(absoluteUrl),
          alternates: { languages: localizedLanguages(route) },
          ...(film && {
            videos: [
              {
                title: xml(film.title),
                description: xml(film.description),
                content_loc: absoluteUrl(film.src),
                thumbnail_loc: absoluteUrl(film.poster),
                duration: Math.round(film.duration),
                publication_date: filmDate,
                family_friendly: "yes" as const,
              },
            ],
          }),
        };
      });
    }),
  );
  return rows.flat();
}
