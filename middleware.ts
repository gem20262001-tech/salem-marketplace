import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";

export async function middleware(request: NextRequest) {
  const host = request.headers.get("host")?.split(":")[0]?.toLowerCase() ?? "";
  const isAdminHost = host === "admin.salem.kz" || host.startsWith("admin.");
  const url = request.nextUrl.clone();

  const adminUrl = process.env.NEXT_PUBLIC_ADMIN_APP_URL;
  if (!isAdminHost && adminUrl && url.pathname.startsWith("/admin")) {
    const destination = new URL(url.pathname.replace(/^\/admin/, "") || "/", adminUrl);
    destination.search = url.search;
    return NextResponse.redirect(destination);
  }

  const isAdminPath = url.pathname.startsWith("/admin");
  let response = NextResponse.next({ request });
  if (isAdminHost && !isAdminPath) {
    url.pathname = url.pathname === "/" ? "/admin" : `/admin${url.pathname}`;
    response = NextResponse.rewrite(url);
  }

  if (isAdminHost || isAdminPath) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (supabaseUrl && supabaseKey) {
      const supabase = createServerClient(supabaseUrl, supabaseKey, {
        cookies: {
          getAll() { return request.cookies.getAll(); },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
            cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          }
        }
      });
      await supabase.auth.getClaims();
    }
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"]
};
