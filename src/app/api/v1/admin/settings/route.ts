import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";
import { verifyApiPermission, recordAuditLog } from "@/lib/auth/rbac";
import { createServiceSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/db/store";
import { BUSINESS_CONFIG } from "@/config/business";

export interface OperationalSettings {
  minDeposit: number;
  lateFeeHourly: number;
  gstRate: number;
  cancellationWindowHours: number;
  conciergePhone: string;
  supportEmail: string;
  studioAddress: string;
  autoMaintenanceHold: boolean;
  maintenanceThresholdDays: number;
  enableEmailAlerts: boolean;
  updatedAt?: string;
  updatedBy?: string;
}

const DEFAULT_SETTINGS: OperationalSettings = {
  minDeposit: 0,
  lateFeeHourly: BUSINESS_CONFIG.pricing.lateFeeHourlyRate,
  gstRate: BUSINESS_CONFIG.pricing.gstRatePercent,
  cancellationWindowHours: BUSINESS_CONFIG.cancellationPolicy.fullRefundHours,
  conciergePhone: BUSINESS_CONFIG.contact.phoneDisplay,
  supportEmail: BUSINESS_CONFIG.contact.email,
  studioAddress: BUSINESS_CONFIG.locations.primaryVault.fullAddress,
  autoMaintenanceHold: true,
  maintenanceThresholdDays: 30,
  enableEmailAlerts: true,
};

// In-memory fallback for local development without Supabase
let inMemorySettings: OperationalSettings = { ...DEFAULT_SETTINGS };

export async function GET(req: NextRequest) {
  try {
    const { user, response } = await verifyApiPermission(req, "settings.read");
    if (response || !user) return response!;

    if (isSupabaseConfigured()) {
      try {
        const supabase = await createServiceSupabaseClient();
        const { data } = await supabase
          .from("website_settings")
          .select("value")
          .eq("key", "operational_settings")
          .maybeSingle();

        if (data?.value) {
          const parsed = JSON.parse(data.value);
          return successResponse({ ...DEFAULT_SETTINGS, ...parsed });
        }
      } catch (err) {
        console.warn("[Settings GET] Supabase fallback to memory:", err);
      }
    }

    return successResponse(inMemorySettings);
  } catch (err: any) {
    console.error("[Settings GET] Error:", err);
    return errorResponse("SETTINGS_FETCH_FAILED", err.message || "Failed to fetch settings", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const { user, response } = await verifyApiPermission(req, "settings.update");
    if (response || !user) return response!;

    const body = await req.json().catch(() => ({}));

    const minDeposit = Number(body.minDeposit ?? inMemorySettings.minDeposit);
    const lateFeeHourly = Number(body.lateFeeHourly ?? inMemorySettings.lateFeeHourly);
    const gstRate = Number(body.gstRate ?? inMemorySettings.gstRate);
    const cancellationWindowHours = Number(body.cancellationWindowHours ?? inMemorySettings.cancellationWindowHours);
    const maintenanceThresholdDays = Number(body.maintenanceThresholdDays ?? inMemorySettings.maintenanceThresholdDays);

    if (
      !Number.isFinite(minDeposit) || minDeposit < 0 ||
      !Number.isFinite(lateFeeHourly) || lateFeeHourly < 0 ||
      !Number.isFinite(gstRate) || gstRate < 0 || gstRate > 100 ||
      !Number.isFinite(cancellationWindowHours) || cancellationWindowHours < 0 ||
      !Number.isFinite(maintenanceThresholdDays) || maintenanceThresholdDays < 1
    ) {
      return errorResponse("INVALID_SETTINGS", "Numeric operational settings must be finite and within valid bounds.", 400);
    }

    const updated: OperationalSettings = {
      ...inMemorySettings,
      minDeposit,
      lateFeeHourly,
      gstRate,
      cancellationWindowHours,
      conciergePhone: String(body.conciergePhone ?? inMemorySettings.conciergePhone).trim(),
      supportEmail: String(body.supportEmail ?? inMemorySettings.supportEmail).trim(),
      studioAddress: String(body.studioAddress ?? inMemorySettings.studioAddress).trim(),
      autoMaintenanceHold: Boolean(body.autoMaintenanceHold ?? inMemorySettings.autoMaintenanceHold),
      maintenanceThresholdDays,
      enableEmailAlerts: Boolean(body.enableEmailAlerts ?? inMemorySettings.enableEmailAlerts),
      updatedAt: new Date().toISOString(),
      updatedBy: user.email || user.fullName,
    };

    if (isSupabaseConfigured()) {
      try {
        const supabase = await createServiceSupabaseClient();
        await supabase
          .from("website_settings")
          .upsert({
            key: "operational_settings",
            value: JSON.stringify(updated),
          }, { onConflict: "key" });
      } catch (err) {
        console.warn("[Settings POST] Supabase upsert error, keeping in memory:", err);
      }
    }

    inMemorySettings = updated;

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "UPDATE_OPERATIONAL_SETTINGS",
      resource: "website_settings",
      resourceId: "operational_settings",
      metadata: updated as any,
    });

    return successResponse(updated, "Operational settings updated successfully");
  } catch (err: any) {
    console.error("[Settings POST] Error:", err);
    return errorResponse("SETTINGS_SAVE_FAILED", err.message || "Failed to update settings", 500);
  }
}
