"use client";

import React, { useEffect, useState } from "react";
import { User, ShieldCheck, Mail, Phone, LogOut, KeyRound, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import {
  adminRequestPasswordResetAction,
  adminSignOutAllDevicesAction,
} from "@/lib/actions/adminAuth";

export default function AdminProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [profile, setProfile] = useState<{
    fullName: string;
    email: string;
    phone: string;
    role: string;
    lastSignIn: string;
  }>({
    fullName: "Staff Operator",
    email: "",
    phone: "Not provided",
    role: "STAFF",
    lastSignIn: "Active session",
  });

  useEffect(() => {
    let active = true;
    const supabase = createClient();
    supabase.auth
      .getUser()
      .then(async ({ data }) => {
        if (!active || !data?.user) {
          setLoading(false);
          return;
        }
        const { data: row } = await supabase
          .from("profiles")
          .select("full_name, email, phone, role")
          .eq("id", data.user.id)
          .single();

        if (active) {
          setProfile({
            fullName: row?.full_name || data.user.user_metadata?.full_name || "Staff Operator",
            email: row?.email || data.user.email || "",
            phone: row?.phone || "Not configured",
            role: String(row?.role || "staff").toUpperCase(),
            lastSignIn: data.user.last_sign_in_at
              ? new Date(data.user.last_sign_in_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
              : "Active session",
          });
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const initials =
    profile.fullName
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "AU";

  return (
    <div className="space-y-6 pb-12">
      <div className="border-b border-white/5 pb-6">
        <h1 className="text-2xl font-light text-[#f5f1e8] font-serif flex items-center gap-3">
          <User className="text-[#d8b36a]" size={24} />
          Admin Profile &amp; Security
        </h1>
        <p className="text-xs text-[#9a9995] font-light mt-1">
          Authenticated staff account metadata, session controls, and password recovery.
        </p>
      </div>

      <div className="admin-card p-6 rounded-2xl border border-white/10 space-y-5 max-w-xl text-xs">
        {loading ? (
          <div className="flex items-center gap-2 text-[#9a9995] font-mono py-4">
            <Loader2 size={16} className="animate-spin text-[#d8b36a]" />
            <span>Loading authenticated profile...</span>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-4 border-b border-white/10 pb-4">
              <div className="w-12 h-12 rounded-full bg-[#d8b36a]/20 border border-[#d8b36a] text-[#d8b36a] font-bold text-lg flex items-center justify-center font-serif">
                {initials}
              </div>
              <div>
                <h3 className="text-base font-semibold text-[#f5f1e8]">{profile.fullName}</h3>
                <p className="text-xs text-[#d8b36a] font-mono">{profile.role}</p>
              </div>
            </div>

            <div className="space-y-2.5 text-[#9a9995] font-mono">
              <p className="flex items-center gap-2">
                <Mail size={14} className="text-[#d8b36a]" /> {profile.email || "No email"}
              </p>
              <p className="flex items-center gap-2">
                <Phone size={14} className="text-[#d8b36a]" /> {profile.phone}
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck size={14} className="text-emerald-400" /> Last sign-in (IST): {profile.lastSignIn}
              </p>
            </div>

            {actionMsg && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono text-[11px]">
                {actionMsg}
              </div>
            )}

            <div className="pt-3 border-t border-white/10 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={actionBusy || !profile.email}
                onClick={async () => {
                  setActionBusy(true);
                  const res = await adminRequestPasswordResetAction(profile.email);
                  setActionBusy(false);
                  setActionMsg(
                    res.success
                      ? "Password reset link dispatched to your administrative email."
                      : res.error || "Unable to send password reset link."
                  );
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-[#f5f1e8] font-mono text-[11px] transition cursor-pointer disabled:opacity-50"
              >
                <KeyRound size={14} className="text-[#d8b36a]" />
                <span>Send Password Reset Link</span>
              </button>

              <button
                type="button"
                disabled={actionBusy}
                onClick={async () => {
                  setActionBusy(true);
                  await adminSignOutAllDevicesAction();
                  setActionBusy(false);
                  router.push("/admin-login");
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 font-mono text-[11px] transition cursor-pointer disabled:opacity-50"
              >
                <LogOut size={14} />
                <span>Sign Out All Devices</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
