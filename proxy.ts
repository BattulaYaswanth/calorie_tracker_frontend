import { NextRequest, NextResponse } from "next/server";

export async function proxy(request: NextRequest) {
  const accessToken =
    request.cookies.get("accessToken")?.value;

  const refreshToken =
    request.cookies.get("refreshToken")?.value;

  const pathname =
    request.nextUrl.pathname;

  const isAuthPage =
    pathname.startsWith("/auth");

  // Logged-in user opening login/signup
  if (
    isAuthPage &&
    accessToken &&
    refreshToken
  ) {
    return NextResponse.redirect(
      new URL("/home", request.url)
    );
  }

  // Protected pages
  if (
    !isAuthPage &&
    !refreshToken
  ) {
    return NextResponse.redirect(
      new URL("/auth/signin", request.url)
    );
  }

      return NextResponse.next();
    }

export const config = {
  matcher: [
    "/",
    "/auth/:path*",
    "/home/:path*",
    "/about/:path*",
  ],
};