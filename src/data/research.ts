import { references } from "@/data/blogPosts";

export const cellSlug = "high-throughput-manufacturing";
export const cellPath = "/services/" + cellSlug;

export const topics = [
  {
    key: "nano",
    slug: "nanolithography",
    image: "/images/research/nano-grating.webp",
    source: references[3],
    optics: {
      title: "NIST · Optical grating scatterometry",
      url: "https://www.nist.gov/programs-projects/optical-grating-scatterometry",
    },
    sourceLabel: 3,
    method: "https://www.nist.gov/programs-projects/metrology-nanolithography",
    institution: "NIST",
    article: "precision-3d-printing-owl-nano-mc",
    related: ["micro", "hybrid"],
  },
  {
    key: "micro",
    slug: "microlithography",
    image: "/images/research/micro-projection.webp",
    source: references[0],
    optics: {
      title: "Texas Instruments · Geometric optics for DLP (PDF, §9.1)",
      url: "https://www.ti.com/lit/an/dlpa044/dlpa044.pdf#page=14",
    },
    sourceLabel: 0,
    method: "https://str.llnl.gov/past-issues/june-2015/light-yet-strong",
    institution: "Lawrence Livermore National Laboratory",
    article: "3d-micro-mirror-lithography-mass-production",
    related: ["nano", "automation"],
  },
  {
    key: "automation",
    slug: cellSlug,
    image: "/images/research/mixed-manufacturing-cell.webp",
    source: references[11],
    sourceLabel: 11,
    method: "https://nvlpubs.nist.gov/nistpubs/ir/2019/NIST.IR.8227.pdf#page=8",
    institution: "NIST IR 8227 (PDF)",
    article: "ces-2025-agents-as-service",
    related: ["hybrid", "micro"],
  },
  {
    key: "hybrid",
    slug: "hybrid-manufacturing",
    image: "/images/research/hybrid-mill.webp",
    source: references[4],
    sourceLabel: 4,
    method:
      "https://www.ornl.gov/publication/toolpath-considerations-hybrid-additive-manufacturing",
    institution: "Oak Ridge National Laboratory",
    article: "3d-micro-mirror-lithography-mass-production",
    related: ["automation", "nano"],
  },
] as const;

export type Topic = (typeof topics)[number];
export type TopicKey = Topic["key"];

export function topicPath(topic: Topic) {
  return `/services/${topic.slug}`;
}
