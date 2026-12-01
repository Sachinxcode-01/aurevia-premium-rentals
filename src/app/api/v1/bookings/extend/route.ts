import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";
import { createServiceSupabaseClient } from "@/lib/supabase/server";
import { verifyApiAuth, recordAuditLog } from "@/lib/auth/rbac";
import { isSupabaseConfigured } from "@/lib/db/store";
import { checkRateLimit } from "@/lib/security/rateLimit";

const STAFF_ROLES = new Set(["staff", "admin", "super_admin"]);

export async function POST(req: NextRequest) {
  try {
    const rateCheck = checkRateLimit(req, "bookings-extend", { windowMs: 5 * 60 * 1000, maxRequests: 15 });
    if (!rateCheck.allowed) {
      return errorResponse("RATE_LIMITED", "Too many extension requests. Please try again later.", 429);
    }

      let callerId: string | null = null;
      let callerEmail = "";
      let callerRole = "customer";

      if (isSupabaseConfigured()) {
        const { user, response } = await verifyApiAuth(req, ["customer", "staff", "admin", "super_admin"]);
        if (response || !user) return response!;
        callerId = user.id;
        callerEmail = user.email;
        callerRole = user.role;
      }

      const body = await req.json().catch(() => ({}));
      const bookingId = typeof body.bookingId === "string" ? body.bookingId.trim() : "";
      const extraDays = Number(body.extraDays);

      if (!bookingId || !Number.isInteger(extraDays) || extraDays < 1 || extraDays > 30) {
        return errorResponse("INVALID_INPUT", "Valid bookingId and integer extraDays (1–30) are required.", 400);
      }

      const supabase = await createServiceSupabaseClient();

      const { data: booking, error: fetchErr } = await supabase
        .from("bookings")
        .select("*, booking_items(product_id, quantity, unit_price)")
        .eq("id", bookingId)
        .single();

        if (fetchErr || !booking) {
          return errorResponse("BOOKING_NOT_FOUND", "Booking record not found.", 404);
        }

        const isStaff = STAFF_ROLES.has(callerRole);
        if (callerId && booking.profile_id !== callerId && !isStaff) {
          return errorResponse("FORBIDDEN", "You are not authorized to extend this booking.", 403);
        }

        if (!["approved", "ready_for_pickup", "rented", "paid", "confirmed"].includes(booking.status)) {
          return errorResponse(
            "INVALID_BOOKING_STATUS",
            `Bookings with status '${booking.status}' cannot be extended.`,
            409
          );
        }

        const currentEnd = new Date(booking.end_date);
        if (isNaN(currentEnd.getTime())) {
          return errorResponse("INVALID_DATES", "Booking has an invalid end date.", 400);
        }

        const extensionStart = new Date(currentEnd);
        extensionStart.setDate(extensionStart.getDate() + 1);
        const newEnd = new Date(currentEnd);
        newEnd.setDate(newEnd.getDate() + extraDays);

        const extStartStr = extensionStart.toISOString().split("T")[0];
        const newEndDateStr = newEnd.toISOString().split("T")[0];

        // Check availability for all booking items during the extension window
        const items = (booking.booking_items || []) as Array<{ product_id: string; quantity: number; unit_price: number }>;
        const { checkProductAvailability } = await import("@/lib/services/availabilityEngine");

        for (const item of items) {
          const avail = await checkProductAvailability(
            item.product_id,
            extStartStr,
            newEndDateStr,
            item.quantity || 1
          );
          if (!avail.available) {
            return errorResponse(
              "EQUIPMENT_UNAVAILABLE",
              avail.reason || "Equipment is already reserved during the requested extension window.",
              409
            );
          }
        }

        const extensionFee = items.reduce(
          (sum, item) => sum + Number(item.unit_price || 0) * (item.quantity || 1) * extraDays,
          0
        );

        const existingNotes = booking.notes ? `${booking.notes}\n` : "";
        const extensionNote = isStaff
          ? `Extended by +${extraDays} days to ${newEndDateStr} by staff (${callerEmail || "admin"}).`
          : `Extension requested for +${extraDays} days (until ${newEndDateStr}, est. ₹${extensionFee}).`;

        const updatePayload: Record<string, unknown> = {
          notes: `${existingNotes}${extensionNote}`,
        };

        // Only staff/admin can immediately commit end_date changes without separate extension payment
        if (isStaff) {
          updatePayload.end_date = newEndDateStr;
          updatePayload.total_rental_fee = Number(booking.total_rental_fee || 0) + extensionFee;
          updatePayload.total_payable = Number(booking.total_payable || 0) + extensionFee;
        }

        const { error: updateErr } = await supabase
          .from("bookings")
          .update(updatePayload)
          .eq("id", bookingId);

        if (updateErr) {
          return errorResponse("EXTENSION_FAILED", updateErr.message, 500);
        }

        await recordAuditLog({
          actorId: callerId || "system",
          actorEmail: callerEmail,
          action: isStaff ? "booking.extended" : "booking.extension_requested",
          resource: "bookings",
          resourceId: bookingId,
          metadata: { extraDays, newEndDate: newEndDateStr, extensionFee },
        });

        return successResponse(
          {
            bookingId,
            extraDays,
            newEndDate: newEndDateStr,
            extensionFee,
            status: isStaff ? "extension_approved" : "extension_requested",
          },
      isStaff
            ? `Rental extended by +${extraDays} days.`
            : `Rental extension request for +${extraDays} days submitted for confirmation.`
        );
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Failed to process rental extension";
        return errorResponse("EXTENSION_FAILED", message, 500);
      }
    }
