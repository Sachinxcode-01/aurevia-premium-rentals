import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";
import { checkProductAvailability } from "@/lib/services/availabilityEngine";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const equipmentId = searchParams.get("equipmentId") || searchParams.get("productId") || searchParams.get("slug");
    const pickupDate = searchParams.get("pickupDate") || searchParams.get("startDate");
    const returnDate = searchParams.get("returnDate") || searchParams.get("endDate");
    const quantity = Math.max(1, Math.min(20, parseInt(searchParams.get("quantity") || "1", 10) || 1));

    if (!equipmentId || !pickupDate || !returnDate) {
      return errorResponse(
        "INVALID_PARAMETERS",
        "Missing required query parameters: equipmentId (or slug), pickupDate, and returnDate",
        400
      );
    }

    const start = new Date(pickupDate);
    const end = new Date(returnDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) {
      return errorResponse("INVALID_DATES", "pickupDate must be a valid date before or equal to returnDate", 400);
    }

    const result = await checkProductAvailability(equipmentId, pickupDate, returnDate, quantity);

    return successResponse(
      {
        equipmentId,
        pickupDate,
        returnDate,
        totalUnits: result.productStock,
        bookedUnits: result.conflictingBookingsCount,
        availableUnits: result.availableStock,
        isAvailable: result.available,
        reason: result.reason,
      },
      result.available
        ? "Equipment is available for selected dates"
        : result.reason || "No available units for the selected dates"
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to verify availability";
    return errorResponse("AVAILABILITY_CHECK_FAILED", message, 500);
  }
}
