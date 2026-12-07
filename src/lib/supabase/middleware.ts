import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { RoleName } from "@/types/database";

const AUTH_ROUTES = ["/login", "/register", "/forgot-password"];

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isAdminRoute = pathname.startsWith("/dashboard");
  const isMemberRoute = pathname.startsWith("/member");
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  if (!user && (isAdminRoute || isMemberRoute)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (user && (isAdminRoute || isMemberRoute || isAuthRoute)) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("is_active, roles(name)")
      .eq("id", user.id)
      .single();

    const roleRelation = profile?.roles as unknown as { name: RoleName } | null;
    const role: RoleName = roleRelation?.name ?? "member";

    if (profile && !profile.is_active) {
      await supabase.auth.signOut();
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.searchParams.set("error", "account_disabled");
      return NextResponse.redirect(loginUrl);
    }

    if (isAuthRoute) {
      const targetUrl = request.nextUrl.clone();
      targetUrl.pathname =
        role === "super_admin" || role === "admin"
          ? "/dashboard"
          : "/member/dashboard";
      return NextResponse.redirect(targetUrl);
    }

    if (isAdminRoute && role === "member") {
      const memberUrl = request.nextUrl.clone();
      memberUrl.pathname = "/member/dashboard";
      return NextResponse.redirect(memberUrl);
    }

    if (pathname.startsWith("/dashboard/pengaturan") && role !== "super_admin") {
      const dashUrl = request.nextUrl.clone();
      dashUrl.pathname = "/dashboard";
      dashUrl.searchParams.set("error", "forbidden");
      return NextResponse.redirect(dashUrl);
    }
  }

  return supabaseResponse;
}
