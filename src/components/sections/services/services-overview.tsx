import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { artwork, capabilities } from "@/config/site";
import { cellPath } from "@/data/research";
import { blogPosts, postPath } from "@/data/blogPosts";

export function ServicesOverview({
  lang,
  dictionary,
}: {
  lang: string;
  dictionary: Dictionary;
}) {
  const { services, hero, blog } = dictionary;
  return (
    <div className="wrap services-list">
      {services.items.map((item, i) => {
        const { imageKey, id, legacyId } = capabilities[i];
        return (
          <section key={id} className="service section" id={id}>
            {legacyId && (
              <span
                className="legacy-anchor"
                aria-hidden="true"
                id={legacyId}
              />
            )}
            <figure>
              <div className="service-image">
                <Image
                  src={artwork[imageKey]}
                  alt={dictionary.images[imageKey]}
                  fill
                  sizes="(max-width:740px) 94vw, 48vw"
                  priority={i === 0}
                  quality={87}
                />
              </div>
              <figcaption className="mono">
                {hero.render} &nbsp; / &nbsp; {item.caption}
              </figcaption>
            </figure>
            <div>
              <div className="kicker">0{i + 1}</div>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
              <p>{item.details}</p>
              <ul>
                {item.features.map((feature) => (
                  <li key={feature}>
                    <Plus size={16} />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link
                href={`/${lang}${id === "robotics" ? cellPath : postPath(blogPosts[i])}`}
                className="text-action"
              >
                {id === "robotics" ? services.cellAction : blog.read}
                <ArrowRight />
              </Link>
              {id === "robotics" && (
                <div>
                  <Link
                    href={`/${lang}${cellPath}#workshop`}
                    className="text-action"
                  >
                    {services.workshopAction}
                    <ArrowRight />
                  </Link>
                </div>
              )}
            </div>
          </section>
        );
      })}
      <section className="simulation section" id="unreal-development">
        <h2>{services.simulation.title}</h2>
        <div>
          <p>{services.simulation.description}</p>
          <Link
            href={`/${lang}${postPath(blogPosts[2])}`}
            className="text-action"
          >
            {blog.references[11]}
            <ArrowRight />
          </Link>
        </div>
      </section>
    </div>
  );
}
