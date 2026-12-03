import type { Metadata } from "next";
import CallsheetManifestClient from "@/app/tools/callsheet-manifest/CallsheetManifestClient";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/navigation/Footer";
import StructuredData from "@/components/seo/StructuredData";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/seo/structured-data";
import { FileText, Printer, ShieldCheck, Film } from "lucide-react";

const PAGE_TITLE = "Camera Department Equipment Manifest & Call Sheet Generator";
const PAGE_DESCRIPTION =
  "Generate and print camera department equipment manifests, Pelican flight-case checklists, and serial tracking call sheets for film shoots.";

export const metadata: Metadata = buildMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/tools/callsheet-manifest",
});

export default function CallsheetManifestPage() {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <StructuredData
        nodes={[
          buildWebPageSchema({
            title: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            path: "/tools/callsheet-manifest",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Callsheet Manifest", path: "/tools/callsheet-manifest" },
          ]),
        ]}
      />
      <div className="print:hidden">
        <Navbar />
      </div>
      <main className="flex-1 pt-28 pb-20">
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden print:hidden">
          <div className="absolute -top-40 right-1/4 h-96 w-96 rounded-full bg-amber-500/10 blur-[140px]" />
          <div className="absolute top-1/2 left-1/4 h-96 w-96 rounded-full bg-emerald-500/10 blur-[160px]" />
        </div>

        <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex justify-center print:hidden">
            <Breadcrumbs
              items={[
                { name: "Home", path: "/" },
                { name: "Callsheet Manifest", path: "/tools/callsheet-manifest" },
              ]}
            />
          </div>

          <div className="mb-10 text-center max-w-4xl mx-auto print:hidden">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1 text-xs font-mono font-bold uppercase tracking-widest text-amber-300">
              <Film className="h-3.5 w-3.5 text-amber-400" />
              <span>Production Logistics Engine</span>
            </div>

            <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
              Camera Dept <span className="bg-linear-to-r from-amber-200 via-amber-400 to-amber-600 bg-clip-text text-transparent">Equipment Manifest</span>
            </h1>

            <p className="mt-4 text-sm text-neutral-400 sm:text-base leading-relaxed">
              Standardize your camera department check-ins. Generate verified equipment manifests with barcode/serial tracking, Pelican flight-case numbers, sensor cleanliness sign-offs, and printable PDF export.
            </p>

            <div className="mt-6 flex flex-wrap justify-center items-center gap-6 text-xs text-neutral-300 font-mono">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>Certified Serial &amp; Asset Number Tracking</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-cyan-400" />
                <span>1st AC &amp; DP Sign-Off Signatures</span>
              </div>
              <div className="flex items-center gap-2">
                <Printer className="h-4 w-4 text-amber-400" />
                <span>Print-Ready High-Contrast Slate Layout</span>
              </div>
            </div>
          </div>

          <CallsheetManifestClient />
        </div>
      </main>
      <div className="print:hidden">
        <Footer />
      </div>
    </div>
  );
}
