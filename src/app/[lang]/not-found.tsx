"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useStatusLabels } from "@/messages/status";

export default function NotFound() {
  const { lang, notFound, home } = useStatusLabels();
  return (
    <div className="wrap page-intro">
      <span className="kicker">404</span>
      <h1>
        {notFound}
        <span className="hot">.</span>
      </h1>
      <div className="actions">
        <Link className="btn btn-orange" href={`/${lang}`}>
          {home}
          <ArrowRight />
        </Link>
      </div>
    </div>
  );
}
