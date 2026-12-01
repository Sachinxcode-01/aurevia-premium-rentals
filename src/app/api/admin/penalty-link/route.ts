import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/store";
import { verifyApiPermission, recordAuditLog } from "@/lib/auth/rbac";
import { BUSINESS_CONFIG } from "@/config/business";
import Razorpay from "razorpay";

export async function POST(request: NextRequest) {
  try {
    const { user, response } = await verifyApiPermission(request, "payment.reconcile");
    if (response || !user) return response!;

    const body = await request.json().catch(() => ({}));
    const { bookingId, amount, description } = body;

    const numericAmount = Number(amount);
    if (!bookingId || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      return NextResponse.json({ error: "Missing or invalid required fields (bookingId, positive amount)." }, { status: 400 });
    }

    // Generate Razorpay Payment Link
    let paymentUrl = "";
    const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
    const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;

    if (razorpayKeyId && razorpayKeySecret && razorpayKeyId !== "your-razorpay-key-id") {
      const rzp = new Razorpay({
        key_id: razorpayKeyId,
        key_secret: razorpayKeySecret,
      });

      const orderRef = `penalty_${bookingId}_${Date.now().toString().slice(-4)}`;
      const link = await rzp.paymentLink.create({
        amount: Math.round(numericAmount * 100), // in paise
        currency: "INR",
        accept_partial: false,
        description: description || `Late return/damage penalty for AUREVIA booking ${bookingId}`,
        reference_id: orderRef,
        callback_url: `${BUSINESS_CONFIG.brand.siteUrl}/dashboard`,
        callback_method: "get",
      });

      paymentUrl = link.short_url;
    } else {
      return NextResponse.json({ error: "Payment gateway credentials are not configured for penalty link generation." }, { status: 503 });
    }

    // Update booking in DB
    await db.updatePenaltyPaymentUrl(bookingId, paymentUrl);

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "payment.penalty_link_created",
      resource: "bookings",
      resourceId: String(bookingId),
      metadata: { amount: numericAmount, paymentUrl },
    });

    return NextResponse.json({ success: true, paymentUrl });
  } catch (err: any) {
    console.error("Penalty link generation error:", err);
    return NextResponse.json({ error: err.message || "Failed to generate payment link." }, { status: 500 });
  }
}
