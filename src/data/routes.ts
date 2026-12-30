import { blogPosts, postPath } from "@/data/blogPosts";
import { topicPath, topics } from "@/data/research";

// Public route suffixes, without the locale prefix.
export const publicRoutes = [
  "",
  "/services",
  ...topics.map(topicPath),
  "/about",
  "/contact",
  "/blog",
  ...blogPosts.map(postPath),
];
