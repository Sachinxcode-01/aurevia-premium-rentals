import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/navigation/Footer";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import StructuredData from "@/components/seo/StructuredData";
import { BUSINESS_CONFIG } from "@/config/business";
import { SEO_CONFIG, SERVICE_AREAS } from "@/lib/seo/config";
import { buildMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildServiceSchema,
  buildWebPageSchema,
} from "@/lib/seo/structured-data";
import { ArrowRight, Clock, MapPin, Truck } from "lucide-react";

const PAGE_TITLE = "Camera Rental Service Areas in Karnataka";
const PAGE_DESCRIPTION =
  "AUREVIA operates its primary Studio Vault in Gadag, Karnataka with scheduled Pelican flight-case delivery to Hubballi, Dharwad, Belagavi, and Bengaluru.";

export const metadata: Metadata = buildMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/locations",
});

export default function LocationsIndexPage() {
  return (
    <div className="min-h-screen bg-obsidian text-ivory flex flex-col">
      <StructuredData
        nodes={[
          buildWebPageSchema({
            title: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            path: "/locations",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Service Areas", path: "/locations" },
          ]),
          buildServiceSchema({
            name: "AUREVIA Camera Rental & Regional Dispatch across Karnataka",
            description: PAGE_DESCRIPTION,
            path: "/locations",
          }),
        ]}
      />
      <Navbar />
      <main className="flex-1 pt-32 pb-20 px-6 md:px-12 max-w-7xl mx-auto w-full space-y-12">
        <div className="border-b border-white/5 pb-10 space-y-4">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "Service Areas", path: "/locations" },
            ]}
          />
          <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gold-champagne font-mono block">
            Verified Studio Vault &amp; Dispatch Network
          </span>
          <h1 className="serif-heading text-4xl md:text-5xl lg:text-6xl font-light text-ivory">
            Karnataka <span className="text-gold">Service Areas</span>
          </h1>
          <p className="text-sm text-muted-gray max-w-2xl font-light leading-relaxed">
            Our physical studio vault is located in Gadag, Karnataka. Filmmakers and photographers can pick up gear directly in Gadag by appointment or book scheduled flight-case delivery across supported Karnataka hubs.
          </p>
        </div>

        {/* Primary Vault Banner */}
        <section className="glass-panel-gold border-gold-border rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-gold-champagne">
              Primary Physical Studio Vault
            </span>
            <h2 className="serif-heading text-2xl font-light text-ivory">
              {BUSINESS_CONFIG.locations.primaryVault.name}
            </h2>
            <p className="text-xs sm:text-sm text-muted-gray flex items-center gap-2">
              <MapPin size={14} className="text-gold-champagne shrink-0" />
              <span>{BUSINESS_CONFIG.locations.primaryVault.fullAddress}</span>
            </p>
            <p className="text-xs text-muted-gray flex items-center gap-2">
              <Clock size={14} className="text-gold-champagne shrink-0" />
              <span>{BUSINESS_CONFIG.hours.summary}</span>
            </p>
          </div>
          <a
            href={SEO_CONFIG.address.mapsQueryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-lg bg-gold-champagne text-obsidian text-xs font-bold uppercase tracking-wider hover:bg-gold-warm transition shrink-0 text-center"
          >
            Open in Google Maps
          </a>
        </section>

        {/* Service Areas Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICE_AREAS.map((area) => (
            <Link
              key={area.slug}
              href={`/locations/${area.slug}`}
              className="glass-panel border-white/5 hover:border-gold-champagne/40 rounded-xl p-6 flex flex-col justify-between space-y-6 transition group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider">
                  <span className="text-gold-champagne">{area.regionLabel}</span>
                  <span className="text-ivory/80">
                    {area.pickupAvailable ? "Pickup + Delivery" : `Delivery ₹${area.deliveryFeeInr}`}
                  </span>
                </div>
                <h2 className="serif-heading text-2xl font-light text-ivory group-hover:text-gold-champagne transition">
                  {area.city}, {area.state}
                </h2>
                <p className="text-xs text-muted-gray font-light leading-relaxed">
                  {area.summary}
                </p>
              </div>
              <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs font-mono text-gold-champagne">
                <span className="inline-flex items-center gap-1.5">
                  <Truck size={13} />
                  {area.deliveryEta}
                </span>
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
