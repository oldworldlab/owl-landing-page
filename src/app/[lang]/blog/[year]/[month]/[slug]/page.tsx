import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/app/[lang]/dictionaries";
import { blogPosts, postPath, references } from "@/data/blogPosts";
import { getPostData, getPostMetadata } from "@/lib/blog";
import { JsonLd } from "@/components/seo/json-ld";
import { TopicIndex } from "@/components/sections/research/topic-index";
import { CopyButton } from "@/components/ui/copy-button";
import { ContactTeaser } from "@/components/sections/contact/contact-teaser";
import {
  absoluteUrl,
  artwork,
  localizedLanguages,
  siteConfig,
} from "@/config/site";

interface Params {
  lang: string;
  year: string;
  month: string;
  slug: string;
}
interface PostProps {
  params: Promise<Params>;
}

export function generateStaticParams({ params }: { params: { lang: string } }) {
  return blogPosts
    .filter((post) => post.translations.includes(params.lang))
    .map((post) => {
      const [year, month] = post.date.split("-");
      return { year, month, slug: post.id };
    });
}

function getPost({ lang, year, month, slug }: Params) {
  const post = blogPosts.find(
    (item) =>
      item.id === slug &&
      item.date.startsWith(`${year}-${month}-`) &&
      item.translations.includes(lang),
  );
  if (!post) notFound();
  return post;
}

export async function generateMetadata({
  params,
}: PostProps): Promise<Metadata> {
  const values = await params;
  const post = getPost(values);
  const { lang, slug } = values;
  const { title, excerpt } = await getPostMetadata(slug, lang);
  const route = postPath(post);
  const canonical = `/${lang}${route}`;
  const dict = await getDictionary(lang);
  const images = [
    {
      url: absoluteUrl(artwork[post.imageKey]),
      alt: dict.images[post.imageKey],
    },
  ];
  return {
    title,
    description: excerpt,
    openGraph: {
      type: "article",
      title,
      description: excerpt,
      url: absoluteUrl(canonical),
      publishedTime: post.date,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: excerpt,
      images,
    },
    alternates: { canonical, languages: localizedLanguages(route) },
  };
}

export default async function Article({ params }: PostProps) {
  const values = await params;
  const post = getPost(values);
  const { lang, slug } = values;
  const [{ nav, blog, hero, contact, images }, data] = await Promise.all([
    getDictionary(lang),
    getPostData(slug, lang),
  ]);
  const url = absoluteUrl(`/${lang}${postPath(post)}`);
  const encoded = encodeURIComponent(url);
  return (
    <>
      <JsonLd
        id="article-structured-data"
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: data.title,
          description: data.excerpt,
          image: absoluteUrl(artwork[post.imageKey]),
          datePublished: post.date,
          dateModified: "2026-12-30",
          inLanguage: lang,
          mainEntityOfPage: url,
          author: {
            "@type": "Organization",
            name: siteConfig.name,
            url: siteConfig.url,
          },
          publisher: {
            "@type": "Organization",
            name: siteConfig.name,
            logo: { "@type": "ImageObject", url: absoluteUrl("/owl_dark.png") },
          },
          citation: post.references.map((index) => references[index]),
        }}
      />
      <article className="article wrap">
        <header className="page-intro">
          <Link className="text-action" href={`/${lang}/blog`}>
            <ArrowLeft />
            {blog.all}
          </Link>
          <time className="mono" dateTime={post.date}>
            {new Date(post.date).toLocaleDateString(lang, {
              day: "numeric",
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            })}
          </time>
          <h1>{data.title}</h1>
          <p>{data.excerpt}</p>
        </header>
        <figure>
          <div className="article-image">
            <Image
              src={artwork[post.imageKey]}
              alt={images[post.imageKey]}
              priority
              fill
              sizes="(max-width:1000px) 90vw, 960px"
            />
          </div>
          <figcaption className="mono">{hero.render}</figcaption>
        </figure>
        <div className="article-body">
          <div dangerouslySetInnerHTML={{ __html: data.contentHtml }} />
          <section className="sources">
            <h2>{blog.sources}</h2>
            <ul>
              {post.references.map((index) => (
                <li key={index}>
                  <a href={references[index]}>
                    {blog.references[index]}
                    <ArrowUpRight />
                  </a>
                </li>
              ))}
            </ul>
          </section>
          <div className="share">
            <span className="mono">{nav.share}</span>
            <CopyButton nav={nav} text={url} />
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`}
            >
              LinkedIn
              <ArrowUpRight />
            </a>
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(data.title)}&url=${encoded}`}
            >
              X<ArrowUpRight />
            </a>
          </div>
        </div>
      </article>
      <TopicIndex lang={lang} article={post.id} />
      <ContactTeaser lang={lang} contact={contact} />
    </>
  );
}
