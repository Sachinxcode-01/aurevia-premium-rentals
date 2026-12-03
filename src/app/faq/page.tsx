import type { Metadata } from "next";
import FaqClient from "@/components/pages/FaqClient";
import StructuredData from "@/components/seo/StructuredData";
import { MOCK_FAQS } from "@/lib/db/mockData";
import { db } from "@/lib/db/store";
import { buildMetadata } from "@/lib/seo/metadata";
import { AEO_FAQS } from "@/lib/seo/faq-data";
import {
  buildBreadcrumbSchema,
  buildFAQSchema,
  buildWebPageSchema,
} from "@/lib/seo/structured-data";

export const revalidate = 3600;

const PAGE_TITLE = "Camera Rental FAQ | Deposits, KYC & Delivery in Gadag";
const PAGE_DESCRIPTION =
  "Direct answers on camera rental pricing, zero security deposit eligibility, Digital KYC documents, Gadag pickup, doorstep delivery, and damage rules at AUREVIA.";

export const metadata: Metadata = buildMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/faq",
});

export default async function FAQPage() {
  let dbFaqs = MOCK_FAQS;
  try {
    const fetched = await db.getFAQs();
    if (fetched && fetched.length > 0) {
      dbFaqs = fetched;
    }
  } catch {
    // Fallback to seed FAQs
  }

  const seen = new Set(AEO_FAQS.map((f) => f.question.trim().toLowerCase()));
  const mergedFaqs = [
    ...AEO_FAQS.map((f, idx) => ({
      id: f.id || `aeo-${idx}`,
      question: f.question,
      answer: f.answer,
      category: f.category || "General",
    })),
    ...dbFaqs.filter((f) => !seen.has(f.question.trim().toLowerCase())),
  ];

  return (
    <>
      <StructuredData
        nodes={[
          buildWebPageSchema({
            title: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            path: "/faq",
            type: "FAQPage",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "FAQ", path: "/faq" },
          ]),
          buildFAQSchema(mergedFaqs),
        ]}
      />
      <FaqClient faqs={mergedFaqs} />
    </>
  );
}
