import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";
import { verifyApiPermission } from "@/lib/auth/rbac";
import { createServiceSupabaseClient } from "@/lib/supabase/server";
import { toISTDateKey } from "@/lib/utils/currency";

export async function GET(req: NextRequest) {
  try {
    const { user, response } = await verifyApiPermission(req, "reports.read");
    if (response || !user) return response!;

    const { searchParams } = new URL(req.url);
    const range = (searchParams.get("range") || "30d").toLowerCase();

    const supabase = await createServiceSupabaseClient();

    // Determine day count from range filter
    let daysCount = 30;
    if (range === "7d") daysCount = 7;
    else if (range === "90d" || range === "3m") daysCount = 90;
    else if (range === "6m") daysCount = 180;
    else if (range === "1y") daysCount = 365;

    const startDateObj = new Date();
    startDateObj.setDate(startDateObj.getDate() - daysCount);
    const startDateIso = startDateObj.toISOString();

    // 1. Fetch filtered bookings with items & products from DB
    const { data: bookings } = await supabase
      .from("bookings")
      .select("id, total_payable, status, created_at, profile_id, booking_items(line_total, product:products(name))")
      .gte("created_at", startDateIso)
      .order("created_at", { ascending: true });

    // 2. Fetch inventory units count for utilization formula
    const { data: units } = await supabase
      .from("inventory_units")
      .select("id, status");

    const totalFleetUnits = units?.length || 0;
    const rentedUnitsCount = (units || []).filter((u: any) => u.status === "rented").length;
    const fleetUtilizationRate = totalFleetUnits > 0 ? Math.round((rentedUnitsCount / totalFleetUnits) * 100) : 0;

    // 3. Build time-series, equipment revenue share, and customer retention metrics
    const dateMap: Record<string, { date: string; revenue: number; bookings: number }> = {};
    const equipmentRevenueMap: Record<string, number> = {};
    const customerBookingCountMap: Record<string, number> = {};
    const now = new Date();

    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateKey = toISTDateKey(d);
      const dateLabel = d.toLocaleDateString("en-IN", { month: "short", day: "numeric", timeZone: "Asia/Kolkata" });
      dateMap[dateKey] = { date: dateLabel, revenue: 0, bookings: 0 };
    }

    let totalPeriodRevenue = 0;
    let totalPeriodBookings = 0;

    if (bookings) {
      for (const b of bookings as any[]) {
        const dateKey = b.created_at ? toISTDateKey(b.created_at) : "";
        const payable = Number(b.total_payable) || 0;

        if (b.status !== "cancelled" && b.status !== "rejected") {
          totalPeriodRevenue += payable;
          totalPeriodBookings += 1;

          if (b.profile_id) {
            customerBookingCountMap[b.profile_id] = (customerBookingCountMap[b.profile_id] || 0) + 1;
          }

          if (Array.isArray(b.booking_items)) {
            for (const item of b.booking_items) {
              const prodName = item.product?.name || "Equipment Package";
              const itemAmount = Number(item.line_total) || payable;
              equipmentRevenueMap[prodName] = (equipmentRevenueMap[prodName] || 0) + itemAmount;
            }
          }
        }

        if (dateMap[dateKey]) {
          dateMap[dateKey].revenue += payable;
          dateMap[dateKey].bookings += 1;
        }
      }
    }

    const topEquipment = Object.entries(equipmentRevenueMap)
      .map(([name, revenue]) => ({ name, revenue }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);

    const distinctCustomers = Object.keys(customerBookingCountMap).length;
    const repeatCustomers = Object.values(customerBookingCountMap).filter((c) => c >= 2).length;
    const repeatRenterRate = distinctCustomers > 0 ? Number(((repeatCustomers / distinctCustomers) * 100).toFixed(1)) : 0;
    const avgLtv = distinctCustomers > 0 ? Math.round(totalPeriodRevenue / distinctCustomers) : 0;

    // 4. KYC completion ratio from live registry
    let kycTotal = 0;
    let kycApproved = 0;
    try {
      const { data: kycSetting } = await supabase
        .from("website_settings")
        .select("value")
        .eq("key", "aurevia_kyc_registry")
        .maybeSingle();
      if (kycSetting?.value) {
        const parsed = JSON.parse(kycSetting.value);
        if (Array.isArray(parsed)) {
          kycTotal = parsed.length;
          kycApproved = parsed.filter((d: any) => String(d.status).toLowerCase() === "approved").length;
        }
      }
    } catch {}
    const kycApprovedPercent = kycTotal > 0 ? Math.round((kycApproved / kycTotal) * 100) : 0;

    const timeSeries = Object.values(dateMap);

    return successResponse(
      {
        range,
        summary: {
          totalRevenue: totalPeriodRevenue,
          totalBookings: totalPeriodBookings,
          averageOrderValue: totalPeriodBookings > 0 ? Math.round(totalPeriodRevenue / totalPeriodBookings) : 0,
          fleetUtilizationRate,
        },
        timeSeries,
        topEquipment,
        retention: {
          distinctCustomers,
          repeatRenterRate,
          avgLtv,
        },
        kycMetrics: {
          totalSubmissions: kycTotal,
          approvedCount: kycApproved,
          approvedPercent: kycApprovedPercent,
          manualPercent: kycTotal > 0 ? 100 - kycApprovedPercent : 0,
        },
      },
      `Revenue and booking analytics generated for ${range} duration`
    );
  } catch (err: any) {
    return errorResponse("ADMIN_ANALYTICS_FAILED", err.message || "Failed to calculate analytics", 500);
  }
}
