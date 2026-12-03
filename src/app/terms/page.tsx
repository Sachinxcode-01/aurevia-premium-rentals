import type { Metadata } from "next";
import TermsClient from "@/components/pages/TermsClient";
import StructuredData from "@/components/seo/StructuredData";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/seo/structured-data";

const PAGE_TITLE = "Rental Terms of Service & Equipment Agreement";
const PAGE_DESCRIPTION =
  "Commercial camera rental terms, KYC zero-deposit eligibility, cancellation refund windows, damage assessment rules, and renter responsibilities at AUREVIA.";

export const metadata: Metadata = buildMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/terms",
});

export default function TermsPage() {
  return (
    <>
      <StructuredData
        nodes={[
          buildWebPageSchema({
            title: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            path: "/terms",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Terms of Service", path: "/terms" },
          ]),
        ]}
      />
      <TermsClient />
    </>
  );
}
