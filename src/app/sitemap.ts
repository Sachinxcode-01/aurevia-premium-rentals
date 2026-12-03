import type { MetadataRoute } from "next";
import { db } from "@/lib/db/store";
import { MOCK_CATEGORIES, MOCK_PRODUCTS } from "@/lib/db/mockData";
import { SEO_CONFIG, SERVICE_AREAS } from "@/lib/seo/config";
import { buildCanonicalUrl } from "@/lib/seo/canonical";
import { RENTAL_GUIDES } from "@/lib/seo/guides-data";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SEO_CONFIG.siteUrl;
  const now = new Date();

  let products = MOCK_PRODUCTS;
  let categories = MOCK_CATEGORIES;
  try {
    const [dbProducts, dbCategories] = await Promise.all([
      db.getProducts(),
      db.getCategories(),
    ]);
    if (dbProducts && dbProducts.length > 0) {
      products = dbProducts.filter((p) => !p.isArchived);
    }
    if (dbCategories && dbCategories.length > 0) {
      categories = dbCategories;
    }
  } catch {
    // Fallback to static seed catalog when DB is unavailable
  }

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: buildCanonicalUrl("/", baseUrl), lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: buildCanonicalUrl("/explore", baseUrl), lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: buildCanonicalUrl("/categories", baseUrl), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: buildCanonicalUrl("/packages", baseUrl), lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: buildCanonicalUrl("/locations", baseUrl), lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: buildCanonicalUrl("/guides", baseUrl), lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: buildCanonicalUrl("/rental-process", baseUrl), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: buildCanonicalUrl("/faq", baseUrl), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: buildCanonicalUrl("/about", baseUrl), lastModified: now, changeFrequency: "monthly", priority: 0.75 },
    { url: buildCanonicalUrl("/contact", baseUrl), lastModified: now, changeFrequency: "monthly", priority: 0.75 },
    { url: buildCanonicalUrl("/explore/compare", baseUrl), lastModified: now, changeFrequency: "weekly", priority: 0.75 },
    { url: buildCanonicalUrl("/explore/recommendations", baseUrl), lastModified: now, changeFrequency: "weekly", priority: 0.75 },
    { url: buildCanonicalUrl("/tools/rig-builder", baseUrl), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: buildCanonicalUrl("/tools/lens-match", baseUrl), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: buildCanonicalUrl("/tools/power-media-calculator", baseUrl), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: buildCanonicalUrl("/tools/sensor-simulator", baseUrl), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: buildCanonicalUrl("/tools/callsheet-manifest", baseUrl), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: buildCanonicalUrl("/return", baseUrl), lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: buildCanonicalUrl("/terms", baseUrl), lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: buildCanonicalUrl("/privacy", baseUrl), lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: buildCanonicalUrl("/cookies", baseUrl), lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: buildCanonicalUrl("/licenses", baseUrl), lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: buildCanonicalUrl(`/categories/${cat.slug}`, baseUrl),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: buildCanonicalUrl(`/gear/${product.slug}`, baseUrl),
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.9,
  }));

  const serviceAreaRoutes: MetadataRoute.Sitemap = SERVICE_AREAS.map((area) => ({
    url: buildCanonicalUrl(`/locations/${area.slug}`, baseUrl),
    lastModified: now,
    changeFrequency: "monthly",
    priority: area.isPrimaryHub ? 0.9 : 0.8,
  }));

  const guideRoutes: MetadataRoute.Sitemap = RENTAL_GUIDES.map((guide) => ({
    url: buildCanonicalUrl(`/guides/${guide.slug}`, baseUrl),
    lastModified: new Date(guide.updatedAt),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [
    ...staticRoutes,
    ...categoryRoutes,
    ...productRoutes,
    ...serviceAreaRoutes,
    ...guideRoutes,
  ];
}
