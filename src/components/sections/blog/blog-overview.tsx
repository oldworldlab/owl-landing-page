import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { blogPosts, postPath } from "@/data/blogPosts";
import { artwork } from "@/config/site";
import { getPostMetadata } from "@/lib/blog";

interface BlogOverviewProps {
  lang: string;
  blog: Dictionary["blog"];
  featured?: boolean;
}

export async function BlogOverview({
  lang,
  blog,
  featured,
}: BlogOverviewProps) {
  const posts = await Promise.all(
    blogPosts
      .filter((post) => post.translations.includes(lang))
      .map(async (post) => ({
        ...post,
        metadata: await getPostMetadata(post.id, lang),
      })),
  );
  return (
    <section
      className="wrap section research"
      id={featured ? "field-notes" : "research"}
    >
      {featured && (
        <div className="section-title">
          <h2>{blog.title}</h2>
          <Link className="text-action" href={`/${lang}/blog`}>
            {blog.all}
            <ArrowRight />
          </Link>
        </div>
      )}
      <div className="publications">
        {posts.map((post) => (
          <Link
            key={post.id}
            className="publication"
            href={`/${lang}${postPath(post)}`}
          >
            <div className="publication-art">
              <Image
                src={artwork[post.imageKey]}
                fill
                sizes="(max-width: 740px) 90vw, 32vw"
                alt=""
              />
            </div>
            <time className="mono" dateTime={post.date}>
              {new Date(post.date).toLocaleDateString(lang, {
                day: "numeric",
                month: "short",
                year: "numeric",
                timeZone: "UTC",
              })}
            </time>
            <div className="publication-title">
              {featured ? (
                <h3>{post.metadata.title}</h3>
              ) : (
                <h2>{post.metadata.title}</h2>
              )}
              <ArrowUpRight />
            </div>
            {!featured && <p>{post.metadata.excerpt}</p>}
          </Link>
        ))}
      </div>
    </section>
  );
}
