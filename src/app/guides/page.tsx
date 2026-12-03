import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/navigation/Footer";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import StructuredData from "@/components/seo/StructuredData";
import { RENTAL_GUIDES } from "@/lib/seo/guides-data";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/seo/structured-data";
import { ArrowRight, BookOpen, Clock } from "lucide-react";

const PAGE_TITLE = "Camera Rental Guides, Checklists & Comparisons";
const PAGE_DESCRIPTION =
  "Practical camera rental guides, Canon EOS R5 vs Nikon Z8 comparisons, wedding equipment checklists, and lens selection advice from AUREVIA in Gadag.";

export const metadata: Metadata = buildMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/guides",
});

export default function GuidesIndexPage() {
  return (
    <div className="min-h-screen bg-obsidian text-ivory flex flex-col">
      <StructuredData
        nodes={[
          buildWebPageSchema({
            title: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            path: "/guides",
            type: "CollectionPage",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Rental Guides", path: "/guides" },
          ]),
        ]}
      />
      <Navbar />
      <main className="flex-1 pt-32 pb-20 px-6 md:px-12 max-w-7xl mx-auto w-full space-y-12">
        <div className="border-b border-white/5 pb-10 space-y-4">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "Rental Guides", path: "/guides" },
            ]}
          />
          <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gold-champagne font-mono block">
            Practical Production Knowledge
          </span>
          <h1 className="serif-heading text-4xl md:text-5xl lg:text-6xl font-light text-ivory">
            Camera Rental <span className="text-gold">Guides &amp; Checklists</span>
          </h1>
          <p className="text-sm text-muted-gray max-w-2xl font-light leading-relaxed">
            Clear, answer-first guides written from real Gadag Studio Vault prep workflows—covering pricing, KYC, wedding kits, lens coverage, and camera comparisons.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {RENTAL_GUIDES.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="glass-panel border-white/5 hover:border-gold-champagne/40 rounded-xl p-6 md:p-8 flex flex-col justify-between space-y-6 transition group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider">
                  <span className="text-gold-champagne flex items-center gap-1.5">
                    <BookOpen size={12} />
                    {guide.category}
                  </span>
                  <span className="text-muted-gray flex items-center gap-1">
                    <Clock size={12} />
                    {guide.readingTimeMinutes} min read
                  </span>
                </div>
                <h2 className="serif-heading text-2xl font-light text-ivory group-hover:text-gold-champagne transition">
                  {guide.title}
                </h2>
                <p className="text-xs sm:text-sm text-muted-gray font-light leading-relaxed">
                  {guide.description}
                </p>
              </div>
              <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs font-mono text-gold-champagne uppercase tracking-wider">
                <span>Read Guide</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
