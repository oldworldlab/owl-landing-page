export const SITE_URL = "https://www.oldworldlabs.com";
export const CONTACT_EMAIL = "info@oldworldlabs.com";
export const DEFAULT_LOCALE = "en";
export const LOCALES = ["en", "de", "es", "ru", "ja", "zh", "fr"] as const;
export type Locale = (typeof LOCALES)[number];

export const siteConfig = {
  name: "Old World Labs",
  legalName: "Old World Labs",
  url: SITE_URL,
  email: CONTACT_EMAIL,
  founded: "2012",
  founder: "Nick Liverman",
  founderUrl: "https://www.nickliverman.com",
  founderX: "https://x.com/parallelao",
  description:
    "Old World Labs builds precision 3D printers, microfluidic hardware and automated mixed manufacturing cells for high-throughput production.",
  openGraphImage: "/share.jpg",
  sameAs: [
    "https://www.youtube.com/@oldworldlabs",
    "https://www.linkedin.com/company/old-world-labs",
    "https://www.facebook.com/OldWorldLabs/",
  ],
} as const;

export const artwork = {
  precision: "/images/hero/precision.webp",
  microfluidics: "/images/hero/microfluidics.webp",
  robotics: "/images/hero/workshop-robotics.webp",
  lab: "/images/about/lab.webp",
  lattice: "/images/blog/lattice-detail.webp",
  mirrors: "/images/blog/mirrors.webp",
  grip: "/images/blog/grip.webp",
} as const;

export const capabilities = [
  {
    id: "3d-printing",
    legacyId: "additive-solutions",
    imageKey: "precision",
  },
  {
    id: "microfluidics",
    legacyId: null,
    imageKey: "microfluidics",
  },
  {
    id: "robotics",
    legacyId: "robotics-automation",
    imageKey: "robotics",
  },
] as const;

export function absoluteUrl(path = "/") {
  return new URL(path, SITE_URL).toString();
}

export function localizedLanguages(route = "") {
  return {
    ...Object.fromEntries(
      LOCALES.map((locale) => [locale, absoluteUrl(`/${locale}${route}`)]),
    ),
    "x-default": absoluteUrl(`/${DEFAULT_LOCALE}${route}`),
  };
}

export function contactMailto(subject = "Project inquiry") {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
}
