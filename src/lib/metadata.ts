import type { Metadata } from "next";
import { getDictionary } from "@/app/[lang]/dictionaries";
import {
  absoluteUrl,
  artwork,
  localizedLanguages,
  siteConfig,
} from "@/config/site";

const cover = {
  home: "precision",
  services: "microfluidics",
  about: "lab",
  blog: "mirrors",
} as const;

export interface PageProps {
  params: Promise<{ lang: string }>;
}

export function pageMetadata(
  page: "home" | "about" | "services" | "blog" | "contact",
) {
  return async ({ params }: PageProps): Promise<Metadata> => {
    const { lang } = await params;
    const dict = await getDictionary(lang);
    const title = dict.meta[page];
    const description =
      page === "home" ? dict.meta.description : dict[page].intro;
    const route = page === "home" ? "" : `/${page}`;
    const canonical = `/${lang}${route}`;
    const key = page === "contact" ? undefined : cover[page];
    const images = key
      ? [{ url: absoluteUrl(artwork[key]), alt: dict.images[key] }]
      : [{ url: absoluteUrl(siteConfig.openGraphImage) }];
    return {
      title:
        page === "home" ? { absolute: `${title} | Old World Labs` } : title,
      description,
      alternates: { canonical, languages: localizedLanguages(route) },
      openGraph: {
        title: `${title} | Old World Labs`,
        description,
        url: absoluteUrl(canonical),
        type: "website",
        siteName: siteConfig.name,
        images,
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images:
          page === "home" ? [absoluteUrl(siteConfig.openGraphImage)] : images,
      },
    };
  };
}
