import { getDictionary } from "../dictionaries";
import { BlogOverview } from "@/components/sections/blog/blog-overview";
import { ContactTeaser } from "@/components/sections/contact/contact-teaser";
import { pageMetadata, type PageProps } from "@/lib/metadata";

export const generateMetadata = pageMetadata("blog");

export default async function BlogPage({ params }: PageProps) {
  const { lang } = await params;
  const { nav, blog, contact } = await getDictionary(lang);
  return (
    <>
      <header className="page-intro wrap">
        <div className="kicker">{nav.blog}</div>
        <h1>
          {blog.title}
          <span className="hot">.</span>
        </h1>
        <p>{blog.intro}</p>
      </header>
      <BlogOverview lang={lang} blog={blog} />
      <ContactTeaser lang={lang} contact={contact} />
    </>
  );
}
