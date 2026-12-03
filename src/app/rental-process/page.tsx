import type { Metadata } from "next";
import RentalProcessClient from "@/components/pages/RentalProcessClient";
import StructuredData from "@/components/seo/StructuredData";
import { BUSINESS_CONFIG } from "@/config/business";
import { buildMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildWebPageSchema,
} from "@/lib/seo/structured-data";

const PAGE_TITLE = "How Camera Rental Works | 4-Step Verification & Pickup";
const PAGE_DESCRIPTION =
  "Step-by-step guide to renting cameras and lenses from AUREVIA in Gadag: online selection, Digital KYC zero-deposit clearance, studio pickup or delivery, and inspection return.";

export const metadata: Metadata = buildMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/rental-process",
});

export default function RentalProcessPage() {
  return (
    <>
      <StructuredData
        nodes={[
          buildWebPageSchema({
            title: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            path: "/rental-process",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "How Rental Works", path: "/rental-process" },
          ]),
          {
            "@type": "HowTo",
            name: "How to Rent Camera Gear from AUREVIA Premium Rentals",
            description: PAGE_DESCRIPTION,
            step: [
              {
                "@type": "HowToStep",
                position: 1,
                name: "Reserve & Configure",
                text: "Select your camera body, cinema lenses, or accessories and choose your pickup and return dates.",
              },
              {
                "@type": "HowToStep",
                position: 2,
                name: "Verify Identity (Digital KYC)",
                text: "Upload valid government photo ID (Aadhaar, Driving Licence, or Passport) to unlock zero-deposit eligibility on standard rentals.",
              },
              {
                "@type": "HowToStep",
                position: 3,
                name: "Gadag Studio Pickup or Pelican Dispatch",
                text: `Collect at ${BUSINESS_CONFIG.locations.primaryVault.fullAddress} (${BUSINESS_CONFIG.hours.shortSummary}) or schedule Pelican flight-case delivery.`,
              },
              {
                "@type": "HowToStep",
                position: 4,
                name: "Shoot & Return Inspection",
                text: "Return equipment at the end of your window for serial verification and condition inspection.",
              },
            ],
          },
        ]}
      />
      <RentalProcessClient />
    </>
  );
}
