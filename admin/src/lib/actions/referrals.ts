"use server";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { isAdminStaffRole, canManageReferrals } from "@/lib/auth/roles";

export interface ReferralRecord {
  id: string;
  referrer_id: string;
  referred_name: string;
  referred_email: string;
  code_used: string;
  status: "pending" | "completed" | "rewarded" | "rejected";
  reward_amount: number;
  friend_discount: number;
  booking_id?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReferralActionResult {
  success: boolean;
  error?: string;
  referrals?: ReferralRecord[];
}

function getServiceSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("Supabase configuration is missing for referral operations.");
  }
  return createSupabaseClient(url, key);
}

async function authorizeAdminStaff(requireWrite = false): Promise<{ authorized: boolean; error?: string }> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { authorized: false, error: "Not authenticated" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const role = profile?.role || "customer";
  const allowed = requireWrite ? canManageReferrals(role) : isAdminStaffRole(role);
  if (!allowed) {
    return {
      authorized: false,
      error: requireWrite
        ? "Forbidden: your role has read-only access and cannot modify referrals."
        : "Forbidden: administrative privileges required.",
    };
  }

  return { authorized: true };
}

// ─── Fetch All Referrals (Admin) ──────────────────────────────
export async function getAdminReferralsAction(): Promise<ReferralActionResult> {
  try {
    const auth = await authorizeAdminStaff();
    if (!auth.authorized) {
      return { success: false, error: auth.error };
    }

    const serviceSupabase = getServiceSupabase();
    const { data, error } = await serviceSupabase
      .from("referrals")
      .select("*, profiles:referrer_id(full_name, email)")
      .order("created_at", { ascending: false });

    if (error) {
      return { success: false, error: error.message, referrals: [] };
    }

    return { success: true, referrals: (data as ReferralRecord[]) || [] };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch admin referrals";
    return { success: false, error: msg, referrals: [] };
  }
}

// ─── Admin Update Referral Status ──────────────────────────────
export async function updateReferralStatusAction(
  referralId: string,
  status: "pending" | "completed" | "rewarded" | "rejected",
  notes?: string
): Promise<ReferralActionResult> {
  try {
    const auth = await authorizeAdminStaff(true);
    if (!auth.authorized) {
      return { success: false, error: auth.error };
    }

    if (!referralId) {
      return { success: false, error: "referralId is required." };
    }

    const serviceSupabase = getServiceSupabase();

    const { error } = await serviceSupabase
      .from("referrals")
      .update({
        status,
        notes: notes || null,
        updated_at: new Date().toISOString(),
      } as never)
      .eq("id", referralId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update referral status";
    return { success: false, error: msg };
  }
}
