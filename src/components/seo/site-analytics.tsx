"use client";

import { useCallback, useEffect } from "react";
import { Analytics, track, type BeforeSend } from "@vercel/analytics/react";

interface SiteAnalyticsProps {
  routes: string[];
}

export function SiteAnalytics({ routes }: SiteAnalyticsProps) {
  const beforeSend = useCallback<BeforeSend>(
    (event) => {
      // Send public page paths only. Drop unknown routes, queries and hashes.
      const { origin, pathname } = new URL(event.url, location.origin);
      const prefix = "/" + document.documentElement.lang;
      if (
        origin !== location.origin ||
        !pathname.startsWith(prefix) ||
        !routes.includes(pathname.slice(prefix.length))
      )
        return null;
      return { ...event, url: origin + pathname };
    },
    [routes],
  );

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link) return;
      // Never pass href, mail subjects or bodies, form values, or link text.
      if (link.protocol === "mailto:") {
        track("Project inquiry click", { destination: "email" });
      } else if (
        link.origin === location.origin &&
        link.pathname === `/${document.documentElement.lang}/contact` &&
        link.pathname !== location.pathname
      ) {
        track("Project inquiry click", { destination: "contact" });
      }
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return <Analytics beforeSend={beforeSend} />;
}
