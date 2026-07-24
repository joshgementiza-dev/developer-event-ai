import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

const roleGuardedPrefixes: { prefix: string; role: "organizer" | "admin" }[] = [
  { prefix: "/organizer", role: "organizer" },
  { prefix: "/admin", role: "admin" },
];

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;

  const needsAuth =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/organizer") ||
    pathname.startsWith("/admin");

  if (needsAuth && !isLoggedIn) {
    const loginUrl = new URL("/login", req.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const guard = roleGuardedPrefixes.find((g) => pathname.startsWith(g.prefix));
  if (guard && isLoggedIn) {
    const role = req.auth?.user?.role;
    const allowed = role === guard.role || role === "admin";
    if (!allowed) {
      return NextResponse.redirect(new URL("/dashboard", req.nextUrl.origin));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/dashboard/:path*", "/organizer/:path*", "/admin/:path*"],
};
