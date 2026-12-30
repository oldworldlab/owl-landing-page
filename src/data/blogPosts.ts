import { LOCALES } from "@/config/site";

export const references = [
  "https://www.proceedings.com/content/046/046756webtoc.pdf",
  "https://eurekamag.com/research/105/018/105018197.php",
  "https://patents.justia.com/assignee/old-world-labs",
  "https://patents.google.com/patent/US10086566B2/en",
  "https://www.research.va.gov/currents/0818-Researchers-strive-to-make-3D-printed-artificial-lung-to-help-Vets-with-respiratory-disease.cfm",
  "https://www.youtube.com/watch?v=ZhVvgT2jy4c",
  "https://3dprintingindustry.com/news/owl-unveils-new-nanoscopic-3d-printers-at-ces-39384/",
  "https://3dprint.com/35431/owl-mc-1-mc-2-ces-2015/",
  "https://www.livescience.com/49466-3d-printers-science-applications.html",
  "https://makezine.com/article/digital-fabrication/3d-printing-workshop/the-state-of-3d-printing-and-scanning-after-ces-2014-the-push-for-mainstreaming-begins/",
  "https://americanlibrariesmagazine.org/blogs/the-scoop/3d-printing-at-ces-2014/",
  "https://www.prnewswire.com/news-releases/old-world-labs-unveils-advanced-ai-agents-at-ces-2025-revolutionizing-robotics-and-virtual-worlds-302347159.html",
] as const;

export interface BlogPost {
  id: string;
  date: string;
  image: string;
  translations: readonly string[];
  references: number[];
}

export const blogPosts: BlogPost[] = [
  {
    id: "precision-3d-printing-owl-nano-mc",
    date: "2026-12-30",
    image: "/images/blog/lattice-detail.webp",
    translations: LOCALES,
    references: [9, 10, 6, 7, 8, 2],
  },
  {
    id: "3d-micro-mirror-lithography-mass-production",
    date: "2026-05-10",
    image: "/images/blog/mirrors.webp",
    translations: LOCALES,
    references: [0, 1, 4, 2, 3],
  },
  {
    id: "ces-2025-agents-as-service",
    date: "2025-01-01",
    image: "/images/blog/grip.webp",
    translations: LOCALES,
    references: [11, 5],
  },
];

export function postPath(post: BlogPost) {
  const [year, month] = post.date.split("-");
  return `/blog/${year}/${month}/${post.id}`;
}
