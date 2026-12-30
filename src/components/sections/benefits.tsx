import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CircuitBoard,
  Bot,
} from "lucide-react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { capabilities } from "@/config/site";
import { cellPath } from "@/data/research";

const icons = [Boxes, CircuitBoard, Bot];

export function Benefits({
  lang,
  services,
}: {
  lang: string;
  services: Dictionary["services"];
}) {
  return (
    <section className="tonal">
      <div className="wrap section">
        <div className="section-title">
          <h2>{services.title}</h2>
          <Link className="text-action" href={`/${lang}/services`}>
            {services.more}
            <ArrowRight />
          </Link>
        </div>
        <div className="capability-list">
          {services.items.map((item, i) => {
            const Icon = icons[i];
            return (
              <Link
                key={item.title}
                className="capability"
                href={
                  capabilities[i].id === "robotics"
                    ? `/${lang}${cellPath}`
                    : `/${lang}/services#${capabilities[i].id}`
                }
              >
                <Icon className="capability-icon" />
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <ArrowUpRight />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
