import { artwork, capabilities } from "@/config/site";
import { blogPosts, postPath } from "@/data/blogPosts";
import { topicPath, topics } from "@/data/research";
import {
  stationIds,
  productIds,
  workshopImage,
  filmPath,
} from "@/data/workshop";

// Locale-independent routes and their main images. Exclude navigation,
// related links and optimized variants of the same original.
export const routeImages = new Map<string, string[]>([
  ["", [artwork.robotics, workshopImage("floor")]],
  ["/services", capabilities.map(({ imageKey }) => artwork[imageKey])],
  ...topics.map((topic): [string, string[]] => [
    topicPath(topic),
    topic.key === "automation"
      ? [
          topic.image,
          workshopImage("floor"),
          ...stationIds.map(workshopImage),
          ...productIds.map(workshopImage),
        ]
      : [topic.image],
  ]),
  [filmPath("workshop-tour"), [workshopImage("floor")]],
  [filmPath("assembly-studies"), [workshopImage("drive")]],
  ["/about", [artwork.lab]],
  ["/contact", []],
  ["/blog", blogPosts.map(({ imageKey }) => artwork[imageKey])],
  ...blogPosts.map((post): [string, string[]] => [
    postPath(post),
    [artwork[post.imageKey]],
  ]),
]);

export const publicRoutes = [...routeImages.keys()];
