import type { Category, Product } from "@/lib/db/mockData";
import type { Review } from "@/lib/db/store";
import { BUSINESS_CONFIG } from "@/config/business";
import type { BreadcrumbItem, FaqItem, RentalGuide, ServiceAreaConfig } from "@/types/seo";
import { SEO_CONFIG, SERVICE_AREAS } from "./config";
import { buildCanonicalUrl, resolveAbsoluteAssetUrl } from "./canonical";

export type JsonLdNode = Record<string, unknown>;

const LEASE_OUT_BUSINESS_FUNCTION = "http://purl.org/goodrelations/v1#LeaseOut";

export function buildOrganizationSchema(): JsonLdNode {
  const siteUrl = SEO_CONFIG.siteUrl;
  return {
    "@type": "Organization",
    "@id": `${siteUrl}${SEO_CONFIG.ids.organization}`,
    name: SEO_CONFIG.siteName,
    legalName: SEO_CONFIG.siteName,
    alternateName: [SEO_CONFIG.shortName, "Aurevia Camera Rentals", "Aurevia Studio Vault"],
    url: siteUrl,
    logo: {
      "@type": "ImageObject",
      url: resolveAbsoluteAssetUrl("/icon.svg"),
    },
    founder: {
      "@type": "Person",
      name: SEO_CONFIG.founderName,
    },
    sameAs: SEO_CONFIG.sameAs,
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: SEO_CONFIG.contact.telephoneE164,
        email: SEO_CONFIG.contact.email,
        contactType: "customer service",
        areaServed: "IN",
        availableLanguage: ["English", "Kannada", "Hindi"],
      },
    ],
  };
}

export function buildLocalBusinessSchema(): JsonLdNode {
  const siteUrl = SEO_CONFIG.siteUrl;
  return {
    "@type": ["LocalBusiness", "Store"],
    "@id": `${siteUrl}${SEO_CONFIG.ids.localBusiness}`,
    name: SEO_CONFIG.siteName,
    description:
      "Professional camera, mirrorless body, cinema lens, lighting, and stabilizer rental vault in Gadag, Karnataka with scheduled regional delivery.",
    url: siteUrl,
    image: resolveAbsoluteAssetUrl(SEO_CONFIG.defaultOgImage),
    telephone: SEO_CONFIG.contact.telephoneE164,
    email: SEO_CONFIG.contact.email,
    priceRange: "₹₹",
    currenciesAccepted: BUSINESS_CONFIG.pricing.currency,
    paymentAccepted: "UPI, Credit Card, Debit Card, NetBanking, Razorpay",
    parentOrganization: {
      "@id": `${siteUrl}${SEO_CONFIG.ids.organization}`,
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: SEO_CONFIG.address.street,
      addressLocality: SEO_CONFIG.address.city,
      addressRegion: SEO_CONFIG.address.state,
      postalCode: SEO_CONFIG.address.postalCode,
      addressCountry: SEO_CONFIG.address.countryCode,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: SEO_CONFIG.address.geo.latitude,
      longitude: SEO_CONFIG.address.geo.longitude,
    },
    hasMap: SEO_CONFIG.address.mapsQueryUrl,
    areaServed: SERVICE_AREAS.map((area) => ({
      "@type": "City",
      name: area.city,
      containedInPlace: {
        "@type": "State",
        name: area.state,
      },
    })),
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: SEO_CONFIG.hours.opens24h,
        closes: SEO_CONFIG.hours.closes24h,
      },
    ],
  };
}

export function buildWebSiteSchema(): JsonLdNode {
  const siteUrl = SEO_CONFIG.siteUrl;
  return {
    "@type": "WebSite",
    "@id": `${siteUrl}${SEO_CONFIG.ids.website}`,
    url: siteUrl,
    name: SEO_CONFIG.siteName,
    alternateName: [SEO_CONFIG.shortName, "Aurevia Camera Rentals"],
    description: SEO_CONFIG.defaultDescription,
    inLanguage: SEO_CONFIG.language,
    publisher: {
      "@id": `${siteUrl}${SEO_CONFIG.ids.organization}`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/explore?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildWebPageSchema(options: {
  title: string;
  description: string;
  path: string;
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage" | "FAQPage";
}): JsonLdNode {
  const pageUrl = buildCanonicalUrl(options.path);
  return {
    "@type": options.type || "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: options.title,
    description: options.description,
    inLanguage: SEO_CONFIG.language,
    isPartOf: {
      "@id": `${SEO_CONFIG.siteUrl}${SEO_CONFIG.ids.website}`,
    },
    about: {
      "@id": `${SEO_CONFIG.siteUrl}${SEO_CONFIG.ids.localBusiness}`,
    },
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path),
    })),
  };
}

export function buildImageObjectSchema(options: {
  url: string;
  caption: string;
  width?: number;
  height?: number;
}): JsonLdNode {
  return {
    "@type": "ImageObject",
    url: resolveAbsoluteAssetUrl(options.url),
    contentUrl: resolveAbsoluteAssetUrl(options.url),
    caption: options.caption,
    ...(options.width ? { width: options.width } : {}),
    ...(options.height ? { height: options.height } : {}),
  };
}

export function buildVideoObjectSchema(options: {
  name: string;
  description: string;
  contentUrl: string;
  thumbnailUrl: string;
  uploadDate: string;
}): JsonLdNode {
  return {
    "@type": "VideoObject",
    name: options.name,
    description: options.description,
    contentUrl: resolveAbsoluteAssetUrl(options.contentUrl),
    thumbnailUrl: resolveAbsoluteAssetUrl(options.thumbnailUrl),
    uploadDate: options.uploadDate,
    publisher: {
      "@id": `${SEO_CONFIG.siteUrl}${SEO_CONFIG.ids.organization}`,
    },
  };
}

/**
 * Builds a Product schema representing rental inventory accurately with GoodRelations LeaseOut
 * and daily UnitPriceSpecification. AggregateRating is included ONLY when genuine,
 * publicly visible approved reviews exist.
 */
export function buildProductSchema(
  product: Product,
  options?: {
    brandName?: string;
    categoryName?: string;
    approvedReviews?: Review[];
  }
): JsonLdNode {
  const productUrl = buildCanonicalUrl(`/gear/${product.slug}`);
  const images =
    product.images && product.images.length > 0
      ? product.images.map((img) => resolveAbsoluteAssetUrl(img))
      : [resolveAbsoluteAssetUrl(product.imagePrimary)];

  const isInStock = !product.isArchived && product.inventoryQty > 0;
  const approvedReviews = (options?.approvedReviews || []).filter(
    (r) => r.isApproved && r.rating >= 1 && r.rating <= 5
  );

  const schema: JsonLdNode = {
    "@type": "Product",
    "@id": `${productUrl}#product`,
    name: product.name,
    description: product.description,
    sku: product.id,
    image: images,
    url: productUrl,
    ...(options?.categoryName ? { category: options.categoryName } : {}),
    brand: {
      "@type": "Brand",
      name: options?.brandName || (product.brandId ? product.brandId : SEO_CONFIG.shortName),
    },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: BUSINESS_CONFIG.pricing.currency,
      price: product.dailyPrice,
      businessFunction: LEASE_OUT_BUSINESS_FUNCTION,
      availability: isInStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: product.dailyPrice,
        priceCurrency: BUSINESS_CONFIG.pricing.currency,
        unitCode: "DAY",
        unitText: "day",
      },
      areaServed: SERVICE_AREAS.map((area) => ({
        "@type": "City",
        name: area.city,
      })),
      seller: {
        "@id": `${SEO_CONFIG.siteUrl}${SEO_CONFIG.ids.localBusiness}`,
      },
    },
  };

  if (approvedReviews.length > 0) {
    const totalRating = approvedReviews.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = Number((totalRating / approvedReviews.length).toFixed(2));
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: averageRating,
      reviewCount: approvedReviews.length,
      bestRating: 5,
      worstRating: 1,
    };
    schema.review = approvedReviews.slice(0, 5).map((r) => ({
      "@type": "Review",
      author: {
        "@type": "Person",
        name: r.authorName,
      },
      datePublished: r.createdAt,
      reviewBody: r.quote,
      reviewRating: {
        "@type": "Rating",
        ratingValue: r.rating,
        bestRating: 5,
        worstRating: 1,
      },
    }));
  }

  return schema;
}

export function buildOfferCatalogSchema(
  products: Product[],
  name: string,
  path: string
): JsonLdNode {
  const url = buildCanonicalUrl(path);
  return {
    "@type": "OfferCatalog",
    "@id": `${url}#catalog`,
    name,
    url,
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: buildProductSchema(product),
    })),
  };
}

export function buildServiceSchema(options: {
  name: string;
  description: string;
  path: string;
  area?: ServiceAreaConfig;
  categories?: Category[];
}): JsonLdNode {
  const url = buildCanonicalUrl(options.path);
  return {
    "@type": "Service",
    "@id": `${url}#service`,
    name: options.name,
    description: options.description,
    serviceType: "Camera and Cinema Equipment Rental",
    url,
    provider: {
      "@id": `${SEO_CONFIG.siteUrl}${SEO_CONFIG.ids.localBusiness}`,
    },
    areaServed: options.area
      ? {
          "@type": "City",
          name: options.area.city,
          containedInPlace: {
            "@type": "State",
            name: options.area.state,
          },
        }
      : SERVICE_AREAS.map((area) => ({
          "@type": "City",
          name: area.city,
        })),
    ...(options.categories && options.categories.length > 0
      ? {
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: `${options.name} Categories`,
            itemListElement: options.categories.map((cat) => ({
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: cat.name,
                description: cat.description,
              },
            })),
          },
        }
      : {}),
  };
}

export function buildFAQSchema(faqs: FaqItem[]): JsonLdNode {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildGuideArticleSchema(guide: RentalGuide): JsonLdNode {
  const url = buildCanonicalUrl(`/guides/${guide.slug}`);
  return {
    "@type": "Article",
    "@id": `${url}#article`,
    headline: guide.title,
    description: guide.description,
    url,
    datePublished: guide.publishedAt,
    dateModified: guide.updatedAt,
    inLanguage: SEO_CONFIG.language,
    author: {
      "@type": "Person",
      name: SEO_CONFIG.founderName,
    },
    publisher: {
      "@id": `${SEO_CONFIG.siteUrl}${SEO_CONFIG.ids.organization}`,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
    },
  };
}

export function buildJsonLdGraph(nodes: JsonLdNode[]): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@graph": nodes,
  };
}
