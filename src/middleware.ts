import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { locales, defaultLocale } from "@/i18n/config";

// Phase 1 scope note (unchanged): simple prefix-based locale routing.
function getLocaleFromPath(pathname: string) {
  const segment = pathname.split("/")[1];
  return locales.find((l) => l === segment);
}

// Admin auth routes are NOT localized.
const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/accept-invite"];
const PROTECTED_PREFIXES = ["/admin"];
const BLOGGER_PROTECTED_PREFIXES = [
  "/blogger/dashboard",
  "/blogger/articles",
  "/blogger/profile",
];
const IDLE_TIMEOUT_SECONDS = 60 * 60;

function sessionIsIdle(token: { lastActivity?: unknown }) {
  return (
    typeof token.lastActivity !== "number" ||
    Math.floor(Date.now() / 1000) - token.lastActivity > IDLE_TIMEOUT_SECONDS
  );
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Admin routes are deliberately not localized. Recover gracefully if a
  // locale-prefixed admin URL is entered or linked accidentally.
  if (/^\/(en|bn)\/admin(?:\/|$)/.test(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(/^\/(en|bn)(?=\/admin(?:\/|$))/, "");
    return NextResponse.redirect(url);
  }

  // --- Teacher portal auth gate -----------------------------------------
  if (pathname === "/teacher/login" || pathname.startsWith("/teacher/login/")) {
    return NextResponse.next();
  }
  if (pathname === "/teacher/dashboard" || pathname.startsWith("/teacher/dashboard/")) {
    const token = await getToken({ req: request, secret: process.env.AUTH_SECRET });
    if (!token || token.role !== "TEACHER" || sessionIsIdle(token)) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/teacher/login";
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // --- Blogger workspace auth gate --------------------------------------
  if (pathname === "/blogger/login" || pathname.startsWith("/blogger/login/")) {
    return NextResponse.next();
  }
  if (
    BLOGGER_PROTECTED_PREFIXES.some(
      (p) => pathname === p || pathname.startsWith(p + "/"),
    )
  ) {
    const token = await getToken({ req: request, secret: process.env.AUTH_SECRET });
    if (!token || sessionIsIdle(token)) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/blogger/login";
      return NextResponse.redirect(loginUrl);
    }
    if (token.role !== "BLOGGER") {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = token.role === "ADMIN" ? "/admin" : "/blogger/login";
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // --- Admin auth gate ---------------------------------------------------
  if (
    PROTECTED_PREFIXES.some(
      (p) => pathname === p || pathname.startsWith(p + "/"),
    )
  ) {
    if (PUBLIC_ADMIN_PATHS.some((p) => pathname.startsWith(p))) {
      return NextResponse.next();
    }

    const token = await getToken({
      req: request,
      secret: process.env.AUTH_SECRET,
    });

    if (!token || sessionIsIdle(token)) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      return NextResponse.redirect(loginUrl);
    }

    if (pathname.startsWith("/admin") && token.role !== "ADMIN" && !PUBLIC_ADMIN_PATHS.some(p => pathname.startsWith(p))) {
      const adminUrl = request.nextUrl.clone();
      adminUrl.pathname =
        token.role === "BLOGGER"
          ? "/blogger/dashboard"
          : token.role === "TEACHER"
            ? "/teacher/dashboard"
            : "/admin/login";
      return NextResponse.redirect(adminUrl);
    }

    // Allowed admin workspace routes.
    const allowedAdminPrefixes = [
      "/admin/login",
      "/admin/administrators",
      "/admin/settings",
      "/admin/alumni",
      "/admin/notices",
      "/admin/careers",
      "/admin/help",
      "/admin/blog",
      "/admin/teachers",
      "/admin/events",
      "/admin/galleries",
      "/admin/site-popup",
      "/admin/complaints",
    ];

    if (
      pathname.startsWith("/admin/") &&
      !allowedAdminPrefixes.some(
        (p) => pathname === p || pathname.startsWith(p + "/"),
      )
    ) {
      const adminUrl = request.nextUrl.clone();
      adminUrl.pathname = "/admin";
      adminUrl.search = "";
      return NextResponse.redirect(adminUrl);
    }

    return NextResponse.next();
  }

  // --- Public site locale redirect --------------------------------------
  const hasLocale = getLocaleFromPath(pathname);

  if (hasLocale) {
    return NextResponse.next();
  }

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    /\.[^/]+$/.test(pathname)
  ) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${defaultLocale}${pathname}`;

  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next|favicon.ico).*)"],
};
