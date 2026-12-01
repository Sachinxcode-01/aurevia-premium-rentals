import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { logSecurityEvent } from "@/lib/auditLogger";
import { isAdminStaffRole } from "@/lib/auth/roles";

function getSafeNextPath(rawNext: string | null, origin: string): string {
  if (!rawNext || !rawNext.startsWith("/") || /^\/[\\/]/.test(rawNext) || rawNext.includes("\\")) {
    return "/";
  }
  try {
    const parsed = new URL(rawNext, origin);
    if (parsed.origin === origin) {
      return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    }
  } catch {
    // Invalid URL
  }
  return "/";
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const safeNext = getSafeNextPath(searchParams.get("next"), origin);

  if (code) {
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);

    const { error: exchangeErr } = await supabase.auth.exchangeCodeForSession(code);

    if (!exchangeErr) {
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        // Verify RBAC privileges strictly from profiles table (never trust user_metadata)
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        const role = profile?.role || "customer";

        if (!isAdminStaffRole(role)) {
          await supabase.auth.signOut();

          await logSecurityEvent({
            eventType: "UNAUTHORIZED_ACCESS_ATTEMPT",
            userId: user.id,
            email: user.email,
            severity: "CRITICAL",
            details: { authProvider: "google", attemptedRole: role },
          });

          return NextResponse.redirect(
            `${origin}/admin-login?error=${encodeURIComponent(
              "Access Denied: Google account does not have administrative privileges."
            )}`
          );
        }

        await logSecurityEvent({
          eventType: "GOOGLE_ADMIN_LOGIN",
          userId: user.id,
          email: user.email,
          severity: "INFO",
          details: { role },
        });

        return NextResponse.redirect(`${origin}${safeNext}`);
      }
    }
  }

  return NextResponse.redirect(`${origin}/admin-login?error=auth_failed`);
}
