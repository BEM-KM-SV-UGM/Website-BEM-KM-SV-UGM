import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

const SUPERADMIN_EMAIL = "bemkm.sv@ugm.ac.id";
const EDITOR_ALLOWED_PREFIXES = ["/admin/vokasipedia", "/admin/profil"];

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (toSet) => {
          toSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          toSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (pathname === "/admin/login") {
    if (user) return NextResponse.redirect(new URL("/admin", request.url));
    return response;
  }

  if (!user) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  const isSuperEmail = (user.email || "").toLowerCase() === SUPERADMIN_EMAIL;
  if (!isSuperEmail) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (!profile) {
      await supabase.auth.signOut();
      return NextResponse.redirect(new URL("/admin/login?error=unassigned", request.url));
    }

    if (profile.role === "editor") {
      const isAllowed =
        pathname === "/admin" ||
        EDITOR_ALLOWED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
      if (!isAllowed) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
    }
  }

  return response;
}

export const config = {
  matcher: "/admin/:path*",
};
