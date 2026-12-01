import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";
import { verifyApiPermission } from "@/lib/auth/rbac";
import { createServiceSupabaseClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  try {
    const { user, response } = await verifyApiPermission(req, "dashboard.read");
    if (response || !user) return response!;

    const { searchParams } = new URL(req.url);
    const timeRange = searchParams.get("range") || "30D";

    const supabase = await createServiceSupabaseClient();

    const [
      { data: bookings },
      { data: kycDocs },
      { data: inventoryUnits },
      { data: products },
      { data: payments },
      { data: refunds },
      { data: reviews },
      { data: tickets },
      { data: notifications },
      { data: auditLogs },
    ] = await Promise.all([
      supabase
        .from("bookings")
        .select("*, booking_items(*, product:products(name, slug, daily_price))")
        .order("created_at", { ascending: false }),
      supabase.from("kyc_documents").select("id, status"),
      supabase.from("inventory_units").select("id, product_id, status"),
      supabase.from("products").select("id, name, daily_price, image_url, is_archived").eq("is_archived", false),
      supabase.from("payments").select("id, amount, status, created_at"),
      supabase.from("refunds").select("id, amount, status"),
      supabase.from("reviews").select("id, is_approved"),
      supabase.from("support_tickets").select("id, status"),
      supabase.from("notifications").select("id, is_read"),
      supabase
        .from("audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(10),
    ]);

    const todayStr = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    const allBookings = bookings || [];
    const allPayments = payments || [];
    const allRefunds = refunds || [];

    // Reconcile collected revenue from actual settled payment records when present, fallback to paid bookings
    const settledPayments = allPayments.filter((p: any) => p.status === "success");
    const collectedRevenue = settledPayments.reduce((sum: number, p: any) => sum + (Number(p.amount) || 0), 0);
    const totalRefunded = allRefunds
      .filter((r: any) => r.status === "processed" || r.status === "completed")
      .reduce((sum: number, r: any) => sum + (Number(r.amount) || 0), 0);

    let bookingGrossRevenue = 0;
    let todaysRevenue = 0;
    let todayTxCount = 0;
    let activeRentals = 0;
    let overdueCount = 0;
    let pendingBookings = 0;
    let returnsPendingCount = 0;

    for (const b of allBookings) {
      const payable = Number(b.total_payable) || 0;
      if (b.status !== "cancelled" && b.status !== "rejected" && b.payment_status === "paid") {
        bookingGrossRevenue += payable;
      }

      if (b.created_at && b.created_at.startsWith(todayStr)) {
        if (b.status !== "cancelled" && b.status !== "rejected") {
          todaysRevenue += payable;
        }
        todayTxCount++;
      }

      if (b.status === "rented" || b.status === "picked_up") {
        activeRentals++;
        returnsPendingCount++;
      }
      if (b.status === "overdue") {
        overdueCount++;
        returnsPendingCount++;
      }
      if (b.status === "pending" || b.status === "approval_pending") {
        pendingBookings++;
      }
    }

    const totalRevenue = settledPayments.length > 0 ? collectedRevenue : bookingGrossRevenue;
    const pendingKYC = (kycDocs || []).filter((d: any) => d.status === "pending").length;
    const pendingReviewsCount = (reviews || []).filter((r: any) => r.is_approved === false).length;
    const openTicketsCount = (tickets || []).filter((t: any) => t.status !== "resolved" && t.status !== "closed").length;
    const unreadNotificationsCount = (notifications || []).filter((n: any) => n.is_read === false).length;
    const pendingRefundsCount = allRefunds.filter((r: any) => r.status === "requested").length;

    const daysCount =
      timeRange === "7D" ? 7 : timeRange === "90D" || timeRange === "3M" ? 90 : timeRange === "1Y" ? 365 : 30;
    const timeSeriesMap: Record<string, { date: string; revenue: number; bookings: number }> = {};

    const now = new Date();
    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateKey = d.toISOString().split("T")[0];
      const label = d.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
      timeSeriesMap[dateKey] = { date: label, revenue: 0, bookings: 0 };
    }

    for (const b of allBookings) {
      if (!b.created_at || b.status === "cancelled" || b.status === "rejected") continue;
      const dateKey = b.created_at.split("T")[0];
      if (timeSeriesMap[dateKey]) {
        timeSeriesMap[dateKey].revenue += Number(b.total_payable) || 0;
        timeSeriesMap[dateKey].bookings += 1;
      }
    }

    const revenueTimeSeries = Object.values(timeSeriesMap);

    const statusCounts: Record<string, number> = {
      "Active Rentals": activeRentals,
      "Ready Pickup": allBookings.filter((b: any) => b.status === "ready_for_pickup" || b.status === "confirmed" || b.status === "approved").length,
      "Approval Pending": pendingBookings,
      "Returned": allBookings.filter((b: any) => b.status === "returned").length,
      "Completed": allBookings.filter((b: any) => b.status === "completed").length,
      "Overdue": overdueCount,
    };

    const statusDistribution = [
      { name: "Active Rentals", value: statusCounts["Active Rentals"] || 0, color: "#818cf8" },
      { name: "Ready Pickup", value: statusCounts["Ready Pickup"] || 0, color: "#34d399" },
      { name: "Approval Pending", value: statusCounts["Approval Pending"] || 0, color: "#fbbf24" },
      { name: "Returned", value: statusCounts["Returned"] || 0, color: "#c084fc" },
      { name: "Completed", value: statusCounts["Completed"] || 0, color: "#9ca3af" },
      { name: "Overdue", value: statusCounts["Overdue"] || 0, color: "#f87171" },
    ];

    const totalInventoryUnits = inventoryUnits?.length || 0;
    const rentedUnitsCount = (inventoryUnits || []).filter((u: any) => u.status === "rented").length;
    const fleetUtilization = totalInventoryUnits > 0 ? Math.round((rentedUnitsCount / totalInventoryUnits) * 100) : 0;

    // Derive mostRentedGear from actual DB products and booking_items
    const activeProducts = products || [];
    const mostRentedGear = activeProducts
      .map((p: any) => {
        const unitCount = (inventoryUnits || []).filter((u: any) => u.product_id === p.id).length;
        const rentedUnits = (inventoryUnits || []).filter((u: any) => u.product_id === p.id && u.status === "rented").length;
        const utilization = unitCount > 0 ? Math.round((rentedUnits / unitCount) * 100) : 0;
        let count = 0;
        let revenue = 0;
        for (const b of allBookings) {
          if (b.status === "cancelled" || b.status === "rejected") continue;
          const matchingItems = (b.booking_items || []).filter((bi: any) => bi.product_id === p.id);
          for (const bi of matchingItems) {
            const qty = Number(bi.quantity) || 1;
            count += qty;
            revenue += (Number(bi.unit_price) || Number(p.daily_price) || 0) * qty;
          }
        }
        return {
          id: p.id,
          name: p.name,
          count,
          revenue,
          utilization,
          image: p.image_url || "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=400",
        };
      })
      .sort((a: any, b: any) => b.count - a.count)
      .slice(0, 6);

    const recentBookings = allBookings.slice(0, 5).map((b: any) => ({
      id: b.reference_code || `AUR-${b.id.slice(0, 5)}`,
      customer: b.contact_name || "Customer",
      gear: b.booking_items?.[0]?.product?.name || "Cinema Equipment",
      dates: `${b.start_date} - ${b.end_date}`,
      amount: Number(b.total_payable) || 0,
      payment: b.payment_status?.toUpperCase() || "UNPAID",
      status: b.status || "pending",
    }));

    const activityFeed = (auditLogs || []).map((a: any, idx: number) => ({
      id: a.id || idx + 1,
      text: `${String(a.action || "EVENT").replace(/\./g, " ").toUpperCase()}: ${a.resource || "system"} #${a.resource_id || ""}`,
      time: new Date(a.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      type: String(a.action || "system").split(".")[0],
    }));

    return successResponse(
      {
        kpis: {
          totalRevenue,
          totalRefunded,
          todaysRevenue,
          todayTxCount,
          activeRentals,
          fleetUtilization,
          pendingKYC,
          overdueCount,
          totalBookings: allBookings.length,
        },
        counts: {
          bookings: pendingBookings,
          kyc: pendingKYC,
          returns: returnsPendingCount,
          reviews: pendingReviewsCount,
          tickets: openTicketsCount,
          notifications: unreadNotificationsCount,
          refunds: pendingRefundsCount,
        },
        revenueTimeSeries,
        statusDistribution,
        mostRentedGear,
        recentBookings,
        activityFeed,
      },
      "Admin dashboard metrics retrieved"
    );
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to load dashboard metrics";
    return errorResponse("ADMIN_DASHBOARD_ERROR", errorMsg, 500);
  }
}
