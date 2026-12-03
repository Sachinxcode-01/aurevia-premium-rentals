import { NextResponse } from "next/server";
import { BUSINESS_CONFIG } from "@/config/business";
import { MOCK_CATEGORIES, MOCK_PRODUCTS } from "@/lib/db/mockData";
import { db } from "@/lib/db/store";
import { SEO_CONFIG, SERVICE_AREAS } from "@/lib/seo/config";
import { buildCanonicalUrl } from "@/lib/seo/canonical";
import { RENTAL_GUIDES } from "@/lib/seo/guides-data";

export const revalidate = 3600;

export async function GET() {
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
    // Fallback to mock catalog
  }

  const lines: string[] = [
    `# ${BUSINESS_CONFIG.brand.fullName}`,
    "",
    `> Professional camera, mirrorless body, cinema lens, lighting, and stabilizer rental service operated by ${BUSINESS_CONFIG.brand.founder} in ${BUSINESS_CONFIG.locations.primaryVault.city}, ${BUSINESS_CONFIG.locations.primaryVault.state}, ${BUSINESS_CONFIG.locations.primaryVault.country}.`,
    "",
    "## Verified Business Details",
    `- Brand: ${BUSINESS_CONFIG.brand.fullName}`,
    `- Owner / Founder: ${BUSINESS_CONFIG.brand.founder}`,
    `- Primary Studio Vault: ${BUSINESS_CONFIG.locations.primaryVault.fullAddress}`,
    `- Operating Hours: ${BUSINESS_CONFIG.hours.summary}`,
    `- Phone / WhatsApp: ${BUSINESS_CONFIG.contact.phoneDisplay}`,
    `- Email: ${BUSINESS_CONFIG.contact.email}`,
    `- Security Deposit Policy: ${BUSINESS_CONFIG.depositPolicy.summary}`,
    `- Cancellation Policy: ${BUSINESS_CONFIG.cancellationPolicy.fullRefundHours}+ hrs full refund; ${BUSINESS_CONFIG.cancellationPolicy.partialRefundHours}–${BUSINESS_CONFIG.cancellationPolicy.fullRefundHours} hrs ${BUSINESS_CONFIG.cancellationPolicy.partialRefundPercent}% refund`,
    `- Taxes: ${BUSINESS_CONFIG.pricing.gstRatePercent}% GST (${BUSINESS_CONFIG.pricing.cgstRatePercent}% CGST + ${BUSINESS_CONFIG.pricing.sgstRatePercent}% SGST)`,
    "",
    "## Core Public Pages",
    `- [Home](${buildCanonicalUrl("/")})`,
    `- [Equipment Catalogue](${buildCanonicalUrl("/explore")})`,
    `- [Production Packages](${buildCanonicalUrl("/packages")})`,
    `- [How Rental Works](${buildCanonicalUrl("/rental-process")})`,
    `- [Frequently Asked Questions](${buildCanonicalUrl("/faq")})`,
    `- [About AUREVIA](${buildCanonicalUrl("/about")})`,
    `- [Contact & Studio Location](${buildCanonicalUrl("/contact")})`,
    "",
    "## Active Rental Equipment",
    ...products.map(
      (p) =>
        `- [${p.name}](${buildCanonicalUrl(`/gear/${p.slug}`)}): ₹${p.dailyPrice}/day, ₹${p.weeklyPrice}/week — ${p.description}`
    ),
    "",
    "## Equipment Categories",
    ...categories.map(
      (c) => `- [${c.name}](${buildCanonicalUrl(`/categories/${c.slug}`)}): ${c.description}`
    ),
    "",
    "## Genuine Service Areas",
    ...SERVICE_AREAS.map(
      (a) =>
        `- [${a.city}, ${a.state}](${buildCanonicalUrl(`/locations/${a.slug}`)}): ${a.regionLabel} (Delivery ₹${a.deliveryFeeInr}${a.pickupAvailable ? "; free studio pickup in Gadag" : ""})`
    ),
    "",
    "## Rental Guides & Answers",
    ...RENTAL_GUIDES.map(
      (g) => `- [${g.title}](${buildCanonicalUrl(`/guides/${g.slug}`)}): ${g.description}`
    ),
    "",
    "## Filmmaker Tools",
    `- [Modular Rig Configurator](${buildCanonicalUrl("/tools/rig-builder")})`,
    `- [Lens & Sensor Coverage Lab](${buildCanonicalUrl("/tools/lens-match")})`,
    `- [Power & Media Runtime Calculator](${buildCanonicalUrl("/tools/power-media-calculator")})`,
    `- [Optical Sensor FOV Simulator](${buildCanonicalUrl("/tools/sensor-simulator")})`,
    `- [Callsheet Equipment Manifest](${buildCanonicalUrl("/tools/callsheet-manifest")})`,
    "",
    `Canonical Site: ${SEO_CONFIG.siteUrl}`,
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
