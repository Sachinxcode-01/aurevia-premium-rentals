import type { Metadata } from "next";
import HomeClient from "@/components/pages/HomeClient";
import StructuredData from "@/components/seo/StructuredData";
import { MOCK_FAQS, MOCK_PRODUCTS } from "@/lib/db/mockData";
import { db } from "@/lib/db/store";
import { buildMetadata } from "@/lib/seo/metadata";
import { SEO_CONFIG } from "@/lib/seo/config";
import { AEO_FAQS } from "@/lib/seo/faq-data";
import {
  buildBreadcrumbSchema,
  buildFAQSchema,
  buildImageObjectSchema,
  buildOfferCatalogSchema,
  buildVideoObjectSchema,
  buildWebPageSchema,
} from "@/lib/seo/structured-data";

export const revalidate = 300;

  export const metadata: Metadata = buildMetadata({
    absoluteTitle: SEO_CONFIG.defaultTitle,
    description: SEO_CONFIG.defaultDescription,
    path: "/",
  });

  export default async function HomePage() {
    const [productsRes, faqsRes, reviewsRes] = await Promise.allSettled([
      db.getProducts(),
      db.getFAQs(),
      db.getReviews(undefined, true),
    ]);

    const products =
      productsRes.status === "fulfilled" && productsRes.value.length > 0
        ? productsRes.value.filter((p) => !p.isArchived)
        : MOCK_PRODUCTS;

    const dbFaqs =
      faqsRes.status === "fulfilled" && faqsRes.value.length > 0
        ? faqsRes.value
        : MOCK_FAQS;

    const approvedReviews =
      reviewsRes.status === "fulfilled" ? reviewsRes.value : [];

    // Combine DB FAQs with AEO core answers while deduplicating similar questions
    const seenQuestions = new Set(dbFaqs.map((f) => f.question.trim().toLowerCase()));
    const extraAeoFaqs = AEO_FAQS.filter(
      (f) => !seenQuestions.has(f.question.trim().toLowerCase())
    )
      .slice(0, 4)
      .map((f, idx) => ({
        id: f.id || `aeo-${idx}`,
        question: f.question,
        answer: f.answer,
        category: f.category || "General",
      }));

    const combinedFaqs = [...dbFaqs, ...extraAeoFaqs];

    return (
      <>
      <StructuredData
          nodes={[
            buildWebPageSchema({
              title: SEO_CONFIG.defaultTitle,
              description: SEO_CONFIG.defaultDescription,
              path: "/",
            }),
            buildBreadcrumbSchema([{ name: "Home", path: "/" }]),
            buildOfferCatalogSchema(
              products,
              "AUREVIA Camera & Cinema Equipment Rental Vault",
              "/"
            ),
            buildFAQSchema(combinedFaqs),
            buildImageObjectSchema({
              url: "/assets/canon-sequence/frame-210.jpg",
              caption: "Canon EOS R5 full-frame camera available for rent at AUREVIA Gadag Studio Vault",
            }),
            buildVideoObjectSchema({
              name: "AUREVIA Canon EOS R5 Commercial Showcase",
              description:
                "Commercial camera showcase demonstrating the Canon EOS R5 optical precision available for rental in Gadag, Karnataka.",
              contentUrl: "/assets/videos/canonvideo.mp4",
              thumbnailUrl: "/assets/canon-sequence/frame-210.jpg",
              uploadDate: "2026-10-01",
            }),
          ]}
        />
        <HomeClient
          initialProducts={products}
          initialFaqs={combinedFaqs}
          initialReviews={approvedReviews}
        />
      </>
    );
  }
