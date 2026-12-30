import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, LOCALES } from "@/config/site";
import { legacyRoutes } from "@/data/legacy";

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const first = url.pathname.split("/")[1];
  const locale = LOCALES.find((code) => code === first);
  const path = locale ? url.pathname.slice(locale.length + 1) : url.pathname;
  const destination = legacyRoutes.get(path.toLowerCase());
  if (locale && !destination) return NextResponse.next();
  // Resolve both the language and the legacy path in one redirect.
  url.pathname = `/${locale ?? DEFAULT_LOCALE}${destination ?? (path === "/" ? "" : path)}`;
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: ["/((?!api/|_next/|_vercel/|.*\\..*).*)"],
};
