import type { Metadata } from "next";
import ReturnClient from "@/components/pages/ReturnClient";
import StructuredData from "@/components/seo/StructuredData";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/seo/structured-data";

const PAGE_TITLE = "Equipment Return & Handover Protocol";
const PAGE_DESCRIPTION =
  "Official equipment return checklist, Gadag Studio Vault drop-off protocol, optical inspection criteria, and deposit settlement rules for AUREVIA rentals.";

export const metadata: Metadata = buildMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/return",
});

export default function ReturnPage() {
  return (
    <>
      <StructuredData
        nodes={[
          buildWebPageSchema({
            title: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            path: "/return",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Equipment Return", path: "/return" },
          ]),
        ]}
      />
      <ReturnClient />
    </>
  );
}
