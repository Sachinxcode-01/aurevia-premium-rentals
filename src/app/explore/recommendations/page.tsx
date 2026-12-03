import type { Metadata } from "next";
import RecommendationsClient from "@/components/pages/RecommendationsClient";
import StructuredData from "@/components/seo/StructuredData";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/seo/structured-data";

const PAGE_TITLE = "Camera & Lens Recommendation Wizard";
const PAGE_DESCRIPTION =
  "Answer three quick questions about your shoot type, experience level, and dates to receive tailored camera rental recommendations from AUREVIA in Gadag.";

export const metadata: Metadata = buildMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/explore/recommendations",
});

export default function RecommendationsPage() {
  return (
    <>
      <StructuredData
        nodes={[
          buildWebPageSchema({
            title: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            path: "/explore/recommendations",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Explore Gear", path: "/explore" },
            { name: "Camera Recommendations", path: "/explore/recommendations" },
          ]),
        ]}
      />
      <RecommendationsClient />
    </>
  );
}
