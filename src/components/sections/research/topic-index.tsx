import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { topics, topicPath, type TopicKey } from "@/data/research";
import { getResearch } from "@/lib/research";
import "./topic-index.css";

interface TopicIndexProps {
  lang: string;
  related?: readonly TopicKey[];
  article?: string;
}

export async function TopicIndex({ lang, related, article }: TopicIndexProps) {
  const copy = await getResearch(lang);
  const items = topics.filter((t) =>
    article ? t.article === article : !related || related.includes(t.key),
  );
  if (!items.length) return null;
  const compact = related || article;
  return (
    <section
      id="rd"
      className={compact ? "topic-index compact" : "topic-index"}
      aria-labelledby="rd-heading"
    >
      <div className="wrap section">
        <header>
          <h2 id="rd-heading">{compact ? copy.related : copy.topicsTitle}</h2>
          {!compact && <p>{copy.topicsIntro}</p>}
        </header>
        <div className="topics">
          {items.map((topic) => (
            <Link
              key={topic.slug}
              href={`/${lang}${topicPath(topic)}`}
              className="topic-link"
            >
              <div className="topic-thumbnail">
                <Image
                  src={topic.image}
                  alt=""
                  fill
                  sizes="(max-width: 620px) 29vw, (max-width: 1024px) 155px, 14vw"
                />
              </div>
              <div>
                <h3>{copy[topic.key].title}</h3>
                <p>{copy[topic.key].summary}</p>
              </div>
              <ArrowUpRight aria-hidden />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
