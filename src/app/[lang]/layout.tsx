import type { Metadata } from "next";
import { LOCALES, siteConfig } from "@/config/site";
import "@fontsource-variable/geist";
import "@fontsource/ibm-plex-mono/500.css";
import "../globals.css";
import { ThemeProvider } from "next-themes";
import { SiteAnalytics } from "@/components/seo/site-analytics";
import { publicRoutes } from "@/data/routes";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { getDictionary } from "./dictionaries";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  applicationName: siteConfig.name,
  title: { default: "Old World Labs", template: "%s | Old World Labs" },
  description: siteConfig.description,
  authors: [{ name: siteConfig.founder, url: siteConfig.founderUrl }],
  publisher: siteConfig.name,
  category: "Precision manufacturing",
  robots: { "max-image-preview": "large" },
};

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export default async function LanguageLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { nav } = await getDictionary(lang);
  return (
    <html lang={lang} suppressHydrationWarning>
      <body>
        <a className="skip-link" href="#main-content">
          {nav.skip}
        </a>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <Header nav={nav} lang={lang} />
          {children}
          <Footer nav={nav} lang={lang} />
        </ThemeProvider>
        {process.env.NODE_ENV === "production" && (
          <SiteAnalytics routes={publicRoutes} />
        )}
      </body>
    </html>
  );
}
