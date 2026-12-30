import { getDictionary } from "../dictionaries";
import { JsonLd } from "@/components/seo/json-ld";
import { BlogOverview } from "@/components/sections/blog/blog-overview";
import { TopicIndex } from "@/components/sections/research/topic-index";
import { ContactTeaser } from "@/components/sections/contact/contact-teaser";
import { pageMetadata, type PageProps } from "@/lib/metadata";
import { absoluteUrl, artwork } from "@/config/site";
import { blogPosts, postPath } from "@/data/blogPosts";
import { getPostMetadata } from "@/lib/blog";

export const generateMetadata = pageMetadata("blog");

export default async function BlogPage({ params }: PageProps) {
  const { lang } = await params;
  const { nav, blog, contact } = await getDictionary(lang);
  const articles = await Promise.all(
    blogPosts
      .filter((post) => post.translations.includes(lang))
      .map(async (post) => ({
        "@type": "Article",
        headline: (await getPostMetadata(post.id, lang)).title,
        url: absoluteUrl(`/${lang}${postPath(post)}`),
        datePublished: post.date,
        image: absoluteUrl(artwork[post.imageKey]),
      })),
  );
  return (
    <>
      <JsonLd
        id="research-collection"
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          url: absoluteUrl(`/${lang}/blog`),
          name: blog.title,
          description: blog.intro,
          inLanguage: lang,
          primaryImageOfPage: absoluteUrl(artwork.mirrors),
          hasPart: articles,
        }}
      />
      <header className="page-intro wrap">
        <div className="kicker">{nav.blog}</div>
        <h1>
          {blog.title}
          <span className="hot">.</span>
        </h1>
        <p>{blog.intro}</p>
      </header>
      <BlogOverview lang={lang} blog={blog} />
      <TopicIndex lang={lang} />
      <ContactTeaser lang={lang} contact={contact} />
    </>
  );
}
