function isSafeId(value: unknown): value is string {
  return typeof value === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(value.trim());
}

export interface AvailabilityResult {
  available: boolean;
  productStock: number;
  availableStock: number;
  conflictingBookingsCount: number;
  reason?: string;
}

const INACTIVE_BOOKING_STATUSES = '("cancelled","rejected","completed","returned")';
const UNAVAILABLE_UNIT_STATUSES = new Set([
  "maintenance",
  "under_maintenance",
  "damaged",
  "decommissioned",
  "retired",
  "unavailable",
]);

export function datesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  const aStart = new Date(startA).getTime();
  const aEnd = new Date(endA).getTime();
  const bStart = new Date(startB).getTime();
  const bEnd = new Date(endB).getTime();

  return aStart <= bEnd && aEnd >= bStart;
}

export async function checkProductAvailability(
  productId: string,
  startDate: string,
  endDate: string,
  requestedQuantity = 1,
  excludeBookingId?: string
): Promise<AvailabilityResult> {
  if (!isSafeId(productId)) {
    return {
      available: false,
      productStock: 0,
      availableStock: 0,
      conflictingBookingsCount: 0,
      reason: "Invalid equipment identifier.",
    };
  }

  const startMs = new Date(startDate).getTime();
  const endMs = new Date(endDate).getTime();
  if (isNaN(startMs) || isNaN(endMs) || startMs > endMs) {
    return {
      available: false,
      productStock: 0,
      availableStock: 0,
      conflictingBookingsCount: 0,
      reason: "Invalid rental date range.",
    };
  }

  let isSupabaseConfigured: () => boolean;
  let db: typeof import("../db/store").db;
  try {
    const storeMod = await import("../db/store");
    isSupabaseConfigured = storeMod.isSupabaseConfigured;
    db = storeMod.db;
  } catch {
    return {
      available: false,
      productStock: 0,
      availableStock: 0,
      conflictingBookingsCount: 0,
      reason: "Availability store unavailable.",
    };
  }

  if (!isSupabaseConfigured()) {
    const product = await db.getProductById(productId);
    if (!product || product.isArchived) {
      return {
        available: false,
        productStock: 0,
        availableStock: 0,
        conflictingBookingsCount: 0,
        reason: "Equipment not found or retired",
      };
    }

    const allBookings = await db.getBookings();
    let conflictingCount = 0;

    for (const b of allBookings) {
      if (excludeBookingId && b.id === excludeBookingId) continue;
      if (["cancelled", "rejected", "completed", "returned"].includes(b.status)) continue;

        const matchingItem = b.items.find((item) => item.productId === product.id || item.productId === productId);
        if (matchingItem && datesOverlap(startDate, endDate, b.startDate, b.endDate)) {
          conflictingCount += matchingItem.quantity || 1;
        }
      }

      const allUnits = await db.getInventoryUnits().catch(() => []);
      const productUnits = allUnits.filter((u) => u.productId === product.id);
      const totalStock =
        productUnits.length > 0
          ? productUnits.filter((u) => !UNAVAILABLE_UNIT_STATUSES.has(u.status)).length
          : product.inventoryQty || 1;

      const availableStock = Math.max(0, totalStock - conflictingCount);

      return {
        available: availableStock >= requestedQuantity,
        productStock: totalStock,
        availableStock,
        conflictingBookingsCount: conflictingCount,
        reason:
          availableStock < requestedQuantity
            ? `Only ${availableStock} unit(s) available for selected dates.`
            : undefined,
      };
    }

    // Supabase real-time DB availability check
    try {
      const { createServiceSupabaseClient } = await import("../supabase/server");
      const supabase = await createServiceSupabaseClient();
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(productId);

      const { data: product } = await supabase
        .from("products")
        .select("id, inventory_qty, is_available, is_archived")
        .eq(isUuid ? "id" : "slug", productId)
        .maybeSingle();

      if (!product) {
        const storeProd = await db.getProductById(productId);
          if (!storeProd || storeProd.isArchived) {
            return {
              available: false,
              productStock: 0,
              availableStock: 0,
              conflictingBookingsCount: 0,
              reason: "Equipment not found in active catalogue.",
            };
          }
          const stock = storeProd.inventoryQty || 1;
          return {
            available: stock >= requestedQuantity,
            productStock: stock,
            availableStock: stock,
            conflictingBookingsCount: 0,
          };
        }

          if (product.is_available === false || product.is_archived === true) {
            return {
              available: false,
              productStock: 0,
              availableStock: 0,
              conflictingBookingsCount: 0,
              reason: "Equipment is currently unavailable",
            };
          }

          // Count physical units excluding maintenance/damaged/retired
          const { data: units } = await supabase
            .from("inventory_units")
            .select("id, status")
            .eq("product_id", product.id);

          let totalStock = product.inventory_qty ?? 1;
          if (units && units.length > 0) {
            totalStock = units.filter((u: { status?: string }) => !UNAVAILABLE_UNIT_STATUSES.has(u.status || "")).length;
          }

          // Active bookings overlapping date range
          let bookingsQuery = supabase
            .from("bookings")
            .select("id, booking_items(product_id, quantity)")
            .not("status", "in", INACTIVE_BOOKING_STATUSES)
            .lte("start_date", endDate)
            .gte("end_date", startDate);

          if (excludeBookingId) {
            bookingsQuery = bookingsQuery.neq("id", excludeBookingId);
          }

          const { data: overlappingBookings } = await bookingsQuery;

          let rentedCount = 0;
          if (overlappingBookings) {
              for (const b of overlappingBookings as Array<{ booking_items?: Array<{ product_id: string; quantity: number }> }>) {
                if (b.booking_items) {
                  for (const item of b.booking_items) {
                      if (item.product_id === product.id || item.product_id === productId) {
                        rentedCount += item.quantity || 1;
                      }
                    }
                  }
                }
              }

              // Manual availability blocks
              const { data: blocks } = await supabase
                .from("availability_blocks")
                .select("id")
                .eq("product_id", product.id)
                .lte("start_date", endDate)
                .gte("end_date", startDate);

              const blockedCount = blocks ? blocks.length : 0;
              const totalConflicts = rentedCount + blockedCount;
              const availableStock = Math.max(0, totalStock - totalConflicts);

              return {
                available: availableStock >= requestedQuantity,
                productStock: totalStock,
                availableStock,
                conflictingBookingsCount: totalConflicts,
                reason:
                  availableStock < requestedQuantity
                    ? `Only ${availableStock} unit(s) available for specified dates.`
                    : undefined,
              };
            } catch (err) {
              console.error("[Availability Engine] Check failed:", err);
              return {
                available: false,
                productStock: 0,
                availableStock: 0,
                conflictingBookingsCount: 0,
                reason: "Unable to verify live availability. Please retry.",
              };
            }
          }
