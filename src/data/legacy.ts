// Paths still linked from coverage or requested from the former OWL site.
// Keep exact matches so obsolete or unrelated URLs continue to return 404.
const printerHistory = "/blog/2026/12/precision-3d-printing-owl-nano-mc";
const projectionResearch =
  "/blog/2026/05/3d-micro-mirror-lithography-mass-production";

export const legacyRoutes = new Map<string, string>([
  ["/about-us", "/about"],
  ["/pages/about-us", "/about"],
  ["/people", "/about"],
  ["/team", "/about"],
  ["/staff", "/about"],
  ["/leadership", "/about"],
  ["/contact-us", "/contact"],
  ["/pages/contact-us", "/contact"],
  ["/pages/contact", "/contact"],
  ["/news", "/blog"],
  ["/category/news", "/blog"],
  ["/product/owl-nano", printerHistory],
  ["/home/product/owl-nano", printerHistory],
  [
    "/old-world-labs-unveils-new-range-professional-grade-3d-printers",
    printerHistory,
  ],
  ["/news/owl-launches-new-mc-1-mc-2-3d-printers-at-ces", printerHistory],
  [
    "/news/the-state-of-3d-printing-and-scanning-after-ces-2014-the-push-for-mainstreaming-begins",
    printerHistory,
  ],
  ["/news/3d-micro-mirror-lithography-for-mass-production", projectionResearch],
  [
    "/news/researchers-strive-to-make-3d-printed-artificial-lung-to-help-vets-with-respiratory-disease",
    projectionResearch,
  ],
  [
    "/news/researchers-strive-to-make-3d-printed-artificial-lung-to-help-vets-with-respiratory-disease-2",
    projectionResearch,
  ],
]);
