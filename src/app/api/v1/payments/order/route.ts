import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";
import { verifyApiAuth } from "@/lib/auth/rbac";
import { createServiceSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security/rateLimit";
import Razorpay from "razorpay";

export async function POST(req: NextRequest) {
  try {
    const rateCheck = checkRateLimit(req, "v1-payments-order", { windowMs: 5 * 60 * 1000, maxRequests: 15 });
    if (!rateCheck.allowed) {
      return errorResponse("RATE_LIMITED", "Too many payment order requests. Please wait.", 429);
    }

    const { user, response } = await verifyApiAuth(req);
    if (response || !user) return response!;

    const body = await req.json();
    const { bookingId } = body;

    if (!bookingId) {
      return errorResponse("INVALID_PAYMENT_REQUEST", "bookingId is required", 400);
    }

    const supabase = await createServiceSupabaseClient();

    // Fetch authoritative booking to check total payable
    const { data: booking, error } = await supabase
      .from("bookings")
      .select("id, total_payable, reference_code, profile_id, status")
      .eq("id", bookingId)
      .single();

    if (error || !booking) {
      return errorResponse("BOOKING_NOT_FOUND", "Booking not found", 404);
    }

    // IDOR protection check: ensure user owns the booking or is admin/staff
    if (booking.profile_id !== user.id && !["admin", "staff", "super_admin"].includes(user.role)) {
      return errorResponse("FORBIDDEN", "You do not have permission to pay for this booking", 403);
    }

    const payableAmount = Number(booking.total_payable);
    if (!Number.isFinite(payableAmount) || payableAmount <= 0) {
      return errorResponse("INVALID_AMOUNT", "Booking has no valid payable balance.", 400);
    }
    const amountInPaise = Math.round(payableAmount * 100);

    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    const isProduction = process.env.NODE_ENV === "production" && process.env.ALLOW_DEMO_PAYMENTS !== "true";

    if (!keyId || !keySecret) {
      if (isProduction) {
        return errorResponse("GATEWAY_UNCONFIGURED", "Payment gateway credentials are not configured.", 500);
      }
      return successResponse({
        orderId: `order_mock_${Math.random().toString(36).substring(2, 10)}`,
        amount: amountInPaise,
        currency: "INR",
        keyId: keyId || "rzp_test_demo",
        bookingId: booking.id,
        referenceCode: booking.reference_code,
      }, "Razorpay test order initialized");
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    let razorpayOrder;
    try {
      razorpayOrder = await razorpay.orders.create({
        amount: amountInPaise,
        currency: "INR",
        receipt: booking.reference_code || `rec_${booking.id.slice(0, 8)}`,
        notes: {
          bookingId: booking.id,
          profileId: user.id,
        },
      });
    } catch (rzpErr: unknown) {
      if (isProduction) {
        const msg = rzpErr instanceof Error ? rzpErr.message : "Failed to initialize payment order";
        return errorResponse("PAYMENT_INIT_FAILED", msg, 502);
      }
      razorpayOrder = {
        id: `order_mock_${Math.random().toString(36).substring(2, 10)}`,
        entity: "order",
        amount: amountInPaise,
        amount_paid: 0,
        amount_due: amountInPaise,
        currency: "INR",
        receipt: booking.reference_code,
        status: "created",
      };
    }

    return successResponse({
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId,
      bookingId: booking.id,
      referenceCode: booking.reference_code,
    }, "Razorpay order initialized successfully");
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to initialize payment";
    return errorResponse("PAYMENT_INIT_FAILED", errorMsg, 500);
  }
}
