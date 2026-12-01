import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const host = request.headers.get("host")?.split(":")[0]?.toLowerCase() ?? "";
  const isAdminHost = host === "admin.salem.kz" || host.startsWith("admin.");
  const url = request.nextUrl.clone();

  if (isAdminHost && !url.pathname.startsWith("/admin")) {
    url.pathname = url.pathname === "/" ? "/admin" : `/admin${url.pathname}`;
    return NextResponse.rewrite(url);
  }

  const adminUrl = process.env.NEXT_PUBLIC_ADMIN_APP_URL;
  if (!isAdminHost && adminUrl && url.pathname.startsWith("/admin")) {
    const destination = new URL(url.pathname.replace(/^\/admin/, "") || "/", adminUrl);
    destination.search = url.search;
    return NextResponse.redirect(destination);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"]
};
