import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api/response";
import { createServiceSupabaseClient } from "@/lib/supabase/server";
import { MOCK_PRODUCTS } from "@/lib/db/mockData";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim().toLowerCase();
    const category = searchParams.get("category")?.trim().toLowerCase();
    const brand = searchParams.get("brand")?.trim().toLowerCase();
    const sort = searchParams.get("sort")?.trim() || "featured";
    const featured = searchParams.get("featured") === "true";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "24", 10) || 24));

    const supabase = await createServiceSupabaseClient();

    let query = supabase
      .from("products")
      .select("*, brand:brands(name, slug), category:categories(name, slug), product_images(image_url, is_primary)")
      .eq("is_archived", false);

    if (featured) query = query.eq("is_featured", true);

    const { data: dbProducts } = await query;

    let items: any[] = dbProducts && dbProducts.length > 0 ? dbProducts : [...MOCK_PRODUCTS];

      if (featured) {
        items = items.filter((p) => p.is_featured ?? p.isFeatured);
      }

      if (category && category !== "all") {
        items = items.filter((p) => {
          const catSlug = p.category?.slug?.toLowerCase();
          const catId = (p.category_id || p.categoryId || "").toLowerCase();
          return catSlug === category || catId === category;
        });
      }

        if(brand && brand !== "all") {
        items = items.filter((p) => {
          const brandSlug = p.brand?.slug?.toLowerCase();
          const brandId = (p.brand_id || p.brandId || "").toLowerCase();
          return brandSlug === brand || brandId === brand;
        });
      }

      if (search) {
        items = items.filter((p) => {
          const name = (p.name || "").toLowerCase();
          const desc = (p.description || "").toLowerCase();
          const brandName = (p.brand?.name || "").toLowerCase();
          const specsStr = p.specs ? JSON.stringify(p.specs).toLowerCase() : "";
          return (
            name.includes(search) ||
            desc.includes(search) ||
            brandName.includes(search) ||
            specsStr.includes(search)
          );
        });
      }

      // Sorting
      items.sort((a, b) => {
        const priceA = Number(a.daily_price ?? a.dailyPrice ?? 0);
        const priceB = Number(b.daily_price ?? b.dailyPrice ?? 0);
        const ratingA = Number(a.rating ?? 0);
        const ratingB = Number(b.rating ?? 0);

        if (sort === "price_asc") return priceA - priceB;
        if (sort === "price_desc") return priceB - priceA;
        if (sort === "rating") return ratingB - ratingA;
        return Number(Boolean(b.is_featured ?? b.isFeatured)) - Number(Boolean(a.is_featured ?? a.isFeatured));
      });

      const total = items.length;
      const pages = Math.ceil(total / limit) || 1;
      const start = (page - 1) * limit;
      const paginatedItems = items.slice(start, start + limit);

      return successResponse(paginatedItems, "Gear items retrieved successfully", 200, {
        page,
        limit,
        total,
        pages,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to fetch gear";
      return errorResponse("FETCH_GEAR_FAILED", message, 500);
    }
  }
