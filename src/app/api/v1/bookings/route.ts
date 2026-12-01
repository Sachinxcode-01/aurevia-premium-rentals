import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";
import { verifyApiAuth, recordAuditLog } from "@/lib/auth/rbac";
import { createServiceSupabaseClient } from "@/lib/supabase/server";
import { calculateBookingPrice } from "@/lib/services/pricingService";
import { validateCoupon } from "@/lib/services/couponService";
import { checkRateLimit } from "@/lib/security/rateLimit";
import { isSafeIdentifier } from "@/lib/security/sanitize";
import { isSupabaseConfigured } from "@/lib/db/store";

export async function GET(req: NextRequest) {
  try {
    const { user, response } = await verifyApiAuth(req, ["customer", "staff", "admin", "super_admin"]);
    if (response || !user) return response!;

    const supabase = await createServiceSupabaseClient();

    const { data: bookings, error } = await supabase
      .from("bookings")
      .select("*, booking_items(*, product:products(name, slug, daily_price))")
      .eq("profile_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      return errorResponse("FETCH_BOOKINGS_FAILED", error.message, 500);
    }

    return successResponse(bookings || [], "User bookings retrieved successfully");
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to fetch bookings";
    return errorResponse("SERVER_ERROR", errorMsg, 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const rateCheck = checkRateLimit(req, "v1-bookings-post", { windowMs: 5 * 60 * 1000, maxRequests: 20 });
    if (!rateCheck.allowed) {
      return errorResponse("RATE_LIMITED", "Too many booking requests. Please try again shortly.", 429);
    }

    const body = await req.json();
    const {
      items,
      startDate,
      endDate,
      deliveryMethod,
      contactName,
      contactPhone,
      contactEmail,
      paymentMethod,
      couponCode,
      profileId: bodyProfileId,
    } = body;

    if (!items || !Array.isArray(items) || items.length === 0 || !startDate || !endDate) {
      return errorResponse("INVALID_BOOKING_DATA", "items array, startDate, and endDate are required", 400);
    }

    let userId: string = bodyProfileId || "guest-user";
    let userEmail = "";

      if (isSupabaseConfigured()) {
        const { user, response } = await verifyApiAuth(req, ["customer", "staff", "admin", "super_admin"]);
        if (response || !user) return response!;
        userId = user.id;
        userEmail = user.email;
      }

      const supabase = await createServiceSupabaseClient();

      // 1. Calculate Server-Side Pricing
      const pricingItems: Array<{ productId: string; dailyPrice: number; quantity: number }> = [];
      const itemRecords: Array<{ product_id: string; quantity: number; unit_price: number }> = [];

      for (const item of items) {
        const productId = item.productId || item.id;
        const quantity = Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1)));

        if (!isSafeIdentifier(productId)) {
          return errorResponse("INVALID_PRODUCT", "Invalid product identifier.", 400);
        }

        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(productId);
        const { data: prod } = await supabase
          .from("products")
          .select("id, name, daily_price, weekly_price, inventory_qty")
        .eq(isUuid ? "id" : "slug", productId)
          .maybeSingle();

        if (!prod) {
          return errorResponse(
            "INVALID_PRODUCT",
            `Product '${productId}' was not found in the active catalogue.`,
            400
          );
        }

        const resolvedProdId = prod.id;

        // Double-Booking & Availability Check
        const { data: units } = await supabase
          .from("inventory_units")
          .select("id, status")
          .eq("product_id", resolvedProdId);

        let totalUnits = prod?.inventory_qty || 1;
        let maintenanceCount = 0;
        if (units && units.length > 0) {
          totalUnits = units.length;
          maintenanceCount = units.filter((u: any) => u.status === "maintenance" || u.status === "decommissioned" || u.status === "damaged").length;
        }

        const usableUnits = Math.max(0, totalUnits - maintenanceCount);

        const { data: overlappingBookings } = await supabase
          .from("bookings")
          .select("id, booking_items(quantity, product_id)")
          .in("status", ["pending", "paid", "approval_pending", "approved", "ready_for_pickup", "rented", "confirmed"])
          .lte("start_date", endDate)
          .gte("end_date", startDate);

        const alreadyBookedQty = (overlappingBookings || []).reduce((sum: number, b: any) => {
          const matchingItems = (b.booking_items || []).filter((bi: any) => bi.product_id === resolvedProdId);
          return sum + matchingItems.reduce((s: number, mi: any) => s + (mi.quantity || 1), 0);
        }, 0);

        if (usableUnits > 0 && alreadyBookedQty + quantity > usableUnits) {
          return errorResponse(
            "EQUIPMENT_UNAVAILABLE",
            `Equipment '${prod?.name || productId}' is fully booked for the selected dates.`,
            409
          );
        }

        const dailyPrice = Number(prod.daily_price);
        if (!Number.isFinite(dailyPrice) || dailyPrice <= 0) {
          return errorResponse("INVALID_PRODUCT", `Product '${prod.name}' has no valid daily tariff.`, 400);
        }

        pricingItems.push({ productId: resolvedProdId, dailyPrice, quantity });

        itemRecords.push({
          product_id: resolvedProdId,
          quantity,
          unit_price: dailyPrice,
        });
      }

      const basePricing = calculateBookingPrice({
        startDate,
        endDate,
        items: pricingItems,
        coupon: null,
        deliveryMethod: deliveryMethod === "delivery" ? "delivery" : "pickup",
      });

      let couponObj = null;
      if (couponCode) {
          const couponRes = await validateCoupon(String(couponCode), basePricing.subtotal);
          if (!couponRes.valid) {
            return errorResponse("INVALID_COUPON", couponRes.reason || "Invalid coupon code.", 400);
          }
          couponObj = {
            code: couponRes.code!,
            discountPercent: couponRes.discountPercent,
            discountFlat: couponRes.discountFlat,
            maxDiscount: couponRes.maxDiscount,
            minBookingAmount: couponRes.minBookingAmount,
            isActive: true,
          };
        }

        const finalPricing = calculateBookingPrice({
          startDate,
          endDate,
          items: pricingItems,
          coupon: couponObj,
          deliveryMethod: deliveryMethod === "delivery" ? "delivery" : "pickup",
        });

        const totalRentalFee = finalPricing.subtotal;
        const taxFee = finalPricing.taxFee;
        const deliveryFee = finalPricing.deliveryFee;
        const discountAmount = finalPricing.discountAmount;
        const totalPayable = finalPricing.totalPayable;
        const referenceCode = `AUR-${Math.floor(100000 + Math.random() * 900000)}`;

        // 2. Insert Booking Record — using service role to bypass RLS
        const { data: booking, error: bookingErr } = await supabase
          .from("bookings")
          .insert({
            profile_id: userId,
            reference_code: referenceCode,
            start_date: startDate,
            end_date: endDate,
            total_rental_fee: totalRentalFee,
            tax_fee: taxFee,
            delivery_fee: deliveryFee,
            discount_amount: discountAmount,
            total_payable: totalPayable,
            status: paymentMethod === "cod" ? "approval_pending" : "pending",
            payment_status: "unpaid",
            delivery_method: deliveryMethod || "pickup",
            contact_name: contactName || "Customer",
            contact_phone: contactPhone || "",
            contact_email: contactEmail || userEmail || "",
            coupon_applied: couponCode || null,
          })
          .select()
          .single();

        if (bookingErr || !booking) {
          console.error("Booking insert error:", bookingErr?.message);
          return errorResponse("CREATE_BOOKING_FAILED", bookingErr?.message || "Failed to save booking", 500);
        }

        // 3. Insert Booking Items
        const bookingItemsToInsert = itemRecords.map((ir) => ({
          booking_id: booking.id,
          product_id: ir.product_id,
          quantity: ir.quantity,
          unit_price: ir.unit_price,
        }));

        await supabase.from("booking_items").insert(bookingItemsToInsert);

        // 4. Audit Log & Notifications
        await recordAuditLog({
          actorId: userId,
          actorEmail: userEmail,
          action: "booking.created",
          resource: "bookings",
          resourceId: booking.id,
          metadata: { referenceCode, totalPayable, startDate, endDate },
        });

        await supabase.from("notifications").insert({
          profile_id: userId,
          title: "Booking Initiated",
          message: `Your reservation request #${referenceCode} has been created. Complete payment to confirm.`,
        });

        return successResponse(
          {
            bookingId: booking.id,
            referenceCode,
            totalPayable,
            status: booking.status,
            paymentStatus: booking.payment_status,
          },
          "Booking created successfully",
          201
        );
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : "Failed to create booking";
        return errorResponse("CREATE_BOOKING_FAILED", errorMsg, 500);
      }
    }

