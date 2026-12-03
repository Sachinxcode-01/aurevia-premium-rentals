import type { Metadata } from "next";
import PrivacyClient from "@/components/pages/PrivacyClient";
import StructuredData from "@/components/seo/StructuredData";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/seo/structured-data";

const PAGE_TITLE = "Privacy Policy & Digital KYC Data Protection";
const PAGE_DESCRIPTION =
  "How AUREVIA Premium Rentals protects personal data, Digital KYC identity documents, payment security, and DPDP Act compliance.";

export const metadata: Metadata = buildMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <>
      <StructuredData
        nodes={[
          buildWebPageSchema({
            title: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            path: "/privacy",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Privacy Policy", path: "/privacy" },
          ]),
        ]}
      />
      <PrivacyClient />
    </>
  );
}
