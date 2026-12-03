import type { Metadata } from "next";
import type { Category, Product } from "@/lib/db/mockData";
import type { MetadataOptions, RentalGuide, ServiceAreaConfig } from "@/types/seo";
import { SEO_CONFIG } from "./config";
import { buildCanonicalUrl, resolveAbsoluteAssetUrl } from "./canonical";

/**
 * Generates clean, type-safe Next.js Metadata without obsolete meta keywords.
 */
export function buildMetadata(options: MetadataOptions): Metadata {
  const canonicalUrl = buildCanonicalUrl(options.path);
  const ogImageUrl = resolveAbsoluteAssetUrl(
    options.image || SEO_CONFIG.defaultOgImage
  );
  const twitterImageUrl = resolveAbsoluteAssetUrl(
    options.image || SEO_CONFIG.defaultTwitterImage
  );
  const resolvedTitle = options.absoluteTitle || options.title || SEO_CONFIG.defaultTitle;
  const imageAlt = options.imageAlt || resolvedTitle;

  const metadata: Metadata = {
    title: options.absoluteTitle
      ? { absolute: options.absoluteTitle }
      : options.title,
    description: options.description,
    openGraph: {
      title: resolvedTitle,
      description: options.description,
      url: canonicalUrl,
      siteName: SEO_CONFIG.siteName,
      locale: SEO_CONFIG.locale,
      type: options.type || "website",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: imageAlt,
        },
      ],
      ...(options.type === "article" && options.publishedTime
        ? {
            publishedTime: options.publishedTime,
            modifiedTime: options.modifiedTime || options.publishedTime,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTitle,
      description: options.description,
      images: [twitterImageUrl],
      creator: SEO_CONFIG.twitterCreator,
    },
  };

  if (options.noIndex) {
    metadata.robots = {
      index: false,
      follow: options.noFollow ? false : true,
      googleBot: {
        index: false,
        follow: options.noFollow ? false : true,
      },
    };
  } else {
    metadata.alternates = {
      canonical: canonicalUrl,
    };
    metadata.robots = {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    };
  }

  return metadata;
}

/**
 * Standardized noindex/nofollow metadata for private, auth, cart, checkout, and operational routes.
 */
export function buildPrivateMetadata(title: string, description: string): Metadata {
  return {
    title,
    description,
    robots: {
      index: false,
      follow: false,
      noarchive: true,
      googleBot: {
        index: false,
        follow: false,
      },
    },
  };
}

/**
 * Generates dynamic product page metadata matching:
 * `{Product Name} Rental in Gadag | ₹{Daily Price}/Day | AUREVIA`
 * Only includes daily price when it is positive and reliably present.
 */
export function buildProductMetadata(product: Product): Metadata {
  const hasReliablePrice =
    typeof product.dailyPrice === "number" &&
    Number.isFinite(product.dailyPrice) &&
    product.dailyPrice > 0;

  const formattedDailyPrice = hasReliablePrice
    ? Math.round(product.dailyPrice).toLocaleString("en-IN")
    : null;

  const absoluteTitle = formattedDailyPrice
    ? `${product.name} Rental in Gadag | ₹${formattedDailyPrice}/Day | ${SEO_CONFIG.shortName}`
    : `${product.name} Rental in Gadag | ${SEO_CONFIG.shortName}`;

  const priceClause = formattedDailyPrice
    ? `from ₹${formattedDailyPrice}/day `
    : "";

  const cleanDesc = product.description.replace(/\s+/g, " ").trim();
  const excerpt = cleanDesc.length > 105 ? `${cleanDesc.slice(0, 102)}...` : cleanDesc;
  const description = `Rent ${product.name} ${priceClause}from ${SEO_CONFIG.siteName} in Gadag, Karnataka. ${excerpt}`;

  return buildMetadata({
    absoluteTitle,
    description,
    path: `/gear/${product.slug}`,
    image: product.imagePrimary || SEO_CONFIG.defaultOgImage,
    imageAlt: `${product.name} rental at ${SEO_CONFIG.siteName} in Gadag`,
  });
}

/**
 * Generates metadata for dedicated crawlable equipment category pages.
 */
export function buildCategoryMetadata(
  category: Category,
  productCount: number
): Metadata {
  const countText =
    productCount > 0
      ? `${productCount} inspected ${category.name.toLowerCase()} option${productCount === 1 ? "" : "s"} available.`
      : `Request concierge sourcing for ${category.name.toLowerCase()} in Gadag and Karnataka.`;

  return buildMetadata({
    title: `${category.name} Rental in Gadag`,
    description: `Rent ${category.name.toLowerCase()} in Gadag, Karnataka from ${SEO_CONFIG.siteName}. ${category.description}. ${countText}`,
    path: `/categories/${category.slug}`,
  });
}

/**
 * Generates metadata for genuine service area pages.
 */
export function buildServiceAreaMetadata(area: ServiceAreaConfig): Metadata {
  const title = area.isPrimaryHub
    ? `Gadag Camera & Cinema Equipment Vault`
    : `Camera Rental Delivery in ${area.city}, ${area.state}`;

  return buildMetadata({
    title,
    description: area.summary.slice(0, 160),
    path: `/locations/${area.slug}`,
  });
}

/**
 * Generates metadata for educational rental guides.
 */
export function buildGuideMetadata(guide: RentalGuide): Metadata {
  return buildMetadata({
    title: guide.seoTitle,
    description: guide.description,
    path: `/guides/${guide.slug}`,
    type: "article",
    publishedTime: guide.publishedAt,
    modifiedTime: guide.updatedAt,
  });
}
