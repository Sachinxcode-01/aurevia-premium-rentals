import { NextRequest, NextResponse } from "next/server";
import { createServiceSupabaseClient } from "@/lib/supabase/server";
import { realtimeHub } from "@/lib/realtime/realtimeHub";
import { checkRateLimit } from "@/lib/security/rateLimit";
import { verifyApiAuth } from "@/lib/auth/rbac";
import { isSupabaseConfigured } from "@/lib/db/store";

export async function GET(req: NextRequest) {
  try {
    const supabase = await createServiceSupabaseClient();
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId");

    let query = supabase
      .from("reviews")
      .select("*")
      .eq("is_approved", true)
      .order("created_at", { ascending: false });

    if (productId) {
      query = query.eq("product_id", productId);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    const formatted = (data || []).map((r: any) => ({
      id: r.id,
      productId: r.product_id,
      authorName: r.author_name || "Verified Creator",
      rating: r.rating || 5,
      quote: r.quote || "",
      isApproved: true,
      createdAt: r.created_at,
    }));

    return NextResponse.json({ success: true, data: formatted });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch reviews";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const rateCheck = checkRateLimit(req, "reviews-post", { windowMs: 5 * 60 * 1000, maxRequests: 10 });
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many review submissions. Please wait a few minutes." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { authorName, rating, quote, productId } = body;

    if (!authorName || !quote) {
      return NextResponse.json(
        { success: false, error: "Author name and review feedback are required." },
        { status: 400 }
      );
    }

    const numericRating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));
    const targetProductId = productId || "p1000000-0000-0000-0000-000000000001";
    const cleanAuthor = String(authorName).trim().slice(0, 100);
    const cleanQuote = String(quote).trim().slice(0, 1500);

    const supabase = await createServiceSupabaseClient();

    // Determine verifiedRental based on actual completed booking by authenticated user
    let isVerifiedRental = false;
    let userEmail = "";
    if (isSupabaseConfigured()) {
      const authRes = await verifyApiAuth(req, ["customer", "staff", "admin", "super_admin"]).catch(() => null);
      if (authRes?.user) {
        userEmail = authRes.user.email;
        const { data: completedBookings } = await supabase
          .from("bookings")
          .select("id, booking_items(product_id)")
          .eq("profile_id", authRes.user.id)
          .in("status", ["completed", "returned"]);
        if (completedBookings && completedBookings.length > 0) {
          isVerifiedRental = completedBookings.some((b: any) =>
            (b.booking_items || []).some((bi: any) => bi.product_id === targetProductId)
          );
        }
      }
    }

    const { data, error } = await supabase
      .from("reviews")
      .insert({
        product_id: targetProductId,
        author_name: cleanAuthor,
        rating: numericRating,
        quote: cleanQuote,
        is_approved: false, // New reviews require admin moderation
      })
      .select()
      .single();

    if (error) {
      console.error("[Reviews POST Error]:", error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    const newReview = {
      id: data.id,
      customerName: data.author_name,
      customerEmail: userEmail,
      productName: "Cinema Equipment",
      rating: data.rating,
      title: "Customer Review",
      comment: data.quote,
      status: "pending" as const,
      verifiedRental: isVerifiedRental,
      createdAt: data.created_at,
    };

    // Broadcast to Admin real-time system so Admin panel updates instantly!
    try {
      realtimeHub.broadcast("REVIEW_CREATED", newReview, "public_website");
    } catch (e) {
      console.warn("Failed to broadcast REVIEW_CREATED event:", e);
    }

    return NextResponse.json({
      success: true,
      data: newReview,
      message: "Your review has been submitted and queued for moderation by the AUREVIA Concierge.",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to submit review";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
