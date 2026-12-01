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
  const [actionMsg, setActionMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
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
              <div
                className={`p-3 rounded-xl border font-mono text-[11px] ${
                  actionMsg.type === "success"
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                    : "bg-red-500/10 border-red-500/30 text-red-400"
                }`}
              >
                {actionMsg.text}
              </div>
            )}

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (newPassword.length < 8) {
                  setActionMsg({ type: "error", text: "New password must be at least 8 characters." });
                  return;
                }
                if (newPassword !== confirmPassword) {
                  setActionMsg({ type: "error", text: "Passwords do not match." });
                  return;
                }
                setActionBusy(true);
                setActionMsg(null);
                try {
                  const supabase = createClient();
                  const { error } = await supabase.auth.updateUser({ password: newPassword });
                  if (error) {
                    setActionMsg({ type: "error", text: error.message || "Unable to update password." });
                  } else {
                    setNewPassword("");
                    setConfirmPassword("");
                    setActionMsg({ type: "success", text: "Administrative password updated cleanly." });
                  }
                } catch (err: unknown) {
                  const msg = err instanceof Error ? err.message : "Failed to update password.";
                  setActionMsg({ type: "error", text: msg });
                } finally {
                  setActionBusy(false);
                }
              }}
              className="pt-3 border-t border-white/10 space-y-3"
            >
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#d8b36a]">
                Update Administrative Password
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 8 chars)"
                  className="bg-[#070707] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#f5f1e8] placeholder-[#9a9995]/50 focus:outline-none focus:border-[#d8b36a]/60"
                />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="bg-[#070707] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#f5f1e8] placeholder-[#9a9995]/50 focus:outline-none focus:border-[#d8b36a]/60"
                />
              </div>
              <button
                type="submit"
                disabled={actionBusy || !newPassword}
                className="px-4 py-2 rounded-xl bg-[#d8b36a] hover:bg-[#b98a43] text-[#070707] font-semibold font-mono text-[11px] transition cursor-pointer disabled:opacity-50"
              >
                Save New Password
              </button>
            </form>

            <div className="pt-3 border-t border-white/10 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={actionBusy || !profile.email}
                onClick={async () => {
                  setActionBusy(true);
                  setActionMsg(null);
                  try {
                    const res = await adminRequestPasswordResetAction(profile.email);
                    setActionMsg({
                      type: res.success ? "success" : "error",
                      text: res.success
                        ? "Password reset link dispatched to your administrative email."
                        : res.error || "Unable to send password reset link.",
                    });
                  } catch (err: unknown) {
                    const msg = err instanceof Error ? err.message : "Unable to send password reset link.";
                    setActionMsg({ type: "error", text: msg });
                  } finally {
                    setActionBusy(false);
                  }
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
                  setActionMsg(null);
                  try {
                    const res = await adminSignOutAllDevicesAction();
                    if (res.success) {
                      router.push("/admin-login");
                    } else {
                      setActionMsg({
                        type: "error",
                        text: res.error || "Failed to revoke sessions across devices.",
                      });
                    }
                  } catch (err: unknown) {
                    const msg = err instanceof Error ? err.message : "Failed to revoke sessions across devices.";
                    setActionMsg({ type: "error", text: msg });
                  } finally {
                    setActionBusy(false);
                  }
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
