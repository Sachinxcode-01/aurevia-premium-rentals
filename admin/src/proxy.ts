import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { isAdminStaffRole } from "@/lib/auth/roles";

function applySecurityHeaders(res: NextResponse): NextResponse {
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (process.env.NODE_ENV === "production") {
    res.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  }
  return res;
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  let response = applySecurityHeaders(
    NextResponse.next({
      request: {
        headers: request.headers,
      },
    })
  );

  // Allow static files, auth callback, and admin-login without auth redirection
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static") ||
    pathname.startsWith("/favicon.ico") ||
    pathname.startsWith("/aurevia-logo.png") ||
    pathname.startsWith("/auth/callback") ||
    pathname === "/admin-login"
  ) {
    return response;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "";

  if (!supabaseUrl || !supabaseKey || supabaseUrl.includes("your-project-id")) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin-login";
    url.searchParams.set("error", "unconfigured");
    return NextResponse.redirect(url);
  }

  // Quick check: does the request carry any Supabase auth cookies?
  const allCookies = request.cookies.getAll();
  const hasAuthCookie = allCookies.some(
    (c) => c.name.includes("-auth-token") || c.name.startsWith("sb-")
  );

  if (!hasAuthCookie) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin-login";
    url.searchParams.set("error", "unauthorized");
    return NextResponse.redirect(url);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 2500);

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = applySecurityHeaders(NextResponse.next({ request }));
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
    global: {
      fetch: (input, init) => {
        return fetch(input, {
          ...init,
          signal: controller.signal,
        });
      },
    },
  });

  let user = null;
  try {
    const { data } = await supabase.auth.getUser();
    user = data?.user ?? null;
  } catch {
    user = null;
  } finally {
    clearTimeout(timeoutId);
  }

  if (!user) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin-login";
    url.searchParams.set("error", "unauthorized");
    return NextResponse.redirect(url);
  }

  // Helper to deny access and redirect to admin login
  const denyAccess = async (errorReason = "insufficient_permissions") => {
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignore signout failure during redirect
    }
    const url = request.nextUrl.clone();
    url.pathname = "/admin-login";
    url.searchParams.set("error", errorReason);
    return NextResponse.redirect(url);
  };

  // Verify RBAC Privileges (fail-closed: require successfully loaded profile)
  let profile: { role: string } | null = null;
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (error || !data) {
      return await denyAccess("insufficient_permissions");
    }
    profile = data;
  } catch {
    return await denyAccess("insufficient_permissions");
  }

  const role = profile.role;

  if (!isAdminStaffRole(role)) {
    return await denyAccess("insufficient_permissions");
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.png|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
