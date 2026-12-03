import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/navigation/Footer";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import StructuredData from "@/components/seo/StructuredData";
import { BUSINESS_CONFIG, buildWhatsAppUrl } from "@/config/business";
import { MOCK_PRODUCTS } from "@/lib/db/mockData";
import { db } from "@/lib/db/store";
import { SEO_CONFIG, SERVICE_AREAS, getServiceAreaBySlug } from "@/lib/seo/config";
import { buildServiceAreaMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildFAQSchema,
  buildServiceSchema,
  buildWebPageSchema,
} from "@/lib/seo/structured-data";
import { ArrowRight, CheckCircle2, Clock, MapPin, MessageCircle, Phone, Truck } from "lucide-react";

export const revalidate = 300;
export const dynamicParams = false;

interface LocationPageProps {
  params: Promise<{ city: string }>;
}

export async function generateStaticParams() {
  return SERVICE_AREAS.map((area) => ({ city: area.slug }));
}

export async function generateMetadata({ params }: LocationPageProps): Promise<Metadata> {
  const { city } = await params;
  const area = getServiceAreaBySlug(city);
  if (!area) {
    notFound();
  }
  return buildServiceAreaMetadata(area);
}

export default async function LocationDetailPage({ params }: LocationPageProps) {
  const { city } = await params;
  const area = getServiceAreaBySlug(city);

  if (!area) {
    notFound();
  }

  const productsRes = await db.getProducts().catch(() => MOCK_PRODUCTS);
  const products = (productsRes.length > 0 ? productsRes : MOCK_PRODUCTS).filter(
    (p) => !p.isArchived
  );

  const whatsappUrl = buildWhatsAppUrl(
    `Hello Prem sir, I would like to rent camera equipment for a shoot in ${area.city}, ${area.state}. Could you confirm availability and ${area.pickupAvailable ? "pickup/delivery" : "delivery"} options?`
  );

  return (
    <div className="min-h-screen bg-obsidian text-ivory flex flex-col">
      <StructuredData
        nodes={[
          buildWebPageSchema({
            title: area.headline,
            description: area.summary,
            path: `/locations/${area.slug}`,
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Service Areas", path: "/locations" },
            { name: area.city, path: `/locations/${area.slug}` },
          ]),
          buildServiceSchema({
            name: area.headline,
            description: area.summary,
            path: `/locations/${area.slug}`,
            area,
          }),
          ...(area.faqs.length > 0 ? [buildFAQSchema(area.faqs)] : []),
        ]}
      />
      <Navbar />
      <main className="flex-1 pt-32 pb-20 px-6 md:px-12 max-w-7xl mx-auto w-full space-y-14">
        {/* Header */}
        <section className="border-b border-white/5 pb-10 space-y-4">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "Service Areas", path: "/locations" },
              { name: area.city, path: `/locations/${area.slug}` },
            ]}
          />
          <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gold-champagne font-mono block">
            {area.regionLabel}
          </span>
          <h1 className="serif-heading text-4xl md:text-5xl lg:text-6xl font-light text-ivory">
            {area.headline}
          </h1>
          <p className="text-sm text-muted-gray max-w-3xl font-light leading-relaxed">
            {area.summary}
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/explore"
              className="px-6 py-3 rounded-lg bg-gold-champagne text-obsidian text-xs font-bold uppercase tracking-wider hover:bg-gold-warm transition inline-flex items-center gap-2"
            >
              <span>Browse Available Gear</span>
              <ArrowRight size={14} />
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider hover:bg-emerald-500/20 transition inline-flex items-center gap-2"
            >
              <MessageCircle size={14} />
              <span>Enquire for {area.city}</span>
            </a>
          </div>
        </section>

        {/* Delivery & Pickup Details */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 glass-panel border-white/5 rounded-xl p-6 md:p-8 space-y-5">
            <h2 className="serif-heading text-2xl font-light text-ivory">
              Delivery Coverage &amp; Booking Conditions in {area.city}
            </h2>
            <ul className="space-y-3 text-xs sm:text-sm text-muted-gray font-light">
              {area.coverageDetails.map((detail) => (
                <li key={detail} className="flex items-start gap-2.5">
                  <CheckCircle2 size={15} className="text-gold-champagne shrink-0 mt-0.5" />
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
            <div className="pt-4 border-t border-white/5 text-xs text-muted-gray leading-relaxed">
              <strong className="text-ivory font-medium">Pickup &amp; Hub Transparency: </strong>
              {area.pickupNotes}
            </div>
          </div>

          <aside className="glass-panel-gold border-gold-border rounded-xl p-6 space-y-4">
            <h2 className="serif-heading text-xl font-light text-ivory">
              Dispatch &amp; Studio Details
            </h2>
            <div className="space-y-3 text-xs text-muted-gray">
              <div className="flex items-start gap-2.5">
                <Truck size={15} className="text-gold-champagne shrink-0 mt-0.5" />
                <div>
                  <span className="text-ivory font-medium block">
                    Standard Dispatch: ₹{area.deliveryFeeInr}
                  </span>
                  <span>{area.deliveryEta}</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin size={15} className="text-gold-champagne shrink-0 mt-0.5" />
                <div>
                  <span className="text-ivory font-medium block">
                    {BUSINESS_CONFIG.locations.primaryVault.name}
                  </span>
                  <span>{BUSINESS_CONFIG.locations.primaryVault.fullAddress}</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock size={15} className="text-gold-champagne shrink-0 mt-0.5" />
                <span>{BUSINESS_CONFIG.hours.summary}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone size={15} className="text-gold-champagne shrink-0 mt-0.5" />
                <a href={BUSINESS_CONFIG.contact.phoneHref} className="text-gold-champagne hover:underline">
                  {BUSINESS_CONFIG.contact.phoneDisplay}
                </a>
              </div>
            </div>
            <a
              href={SEO_CONFIG.address.mapsQueryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full py-2.5 text-center rounded-lg border border-gold-champagne/40 text-gold-champagne text-xs font-mono uppercase tracking-wider hover:bg-gold-champagne/10 transition"
            >
              View Gadag Studio on Map
            </a>
          </aside>
        </section>

        {/* Available Equipment for this Area */}
        <section className="space-y-6">
          <h2 className="serif-heading text-2xl md:text-3xl font-light text-ivory">
            Featured Rental Equipment for {area.city} Shoots
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {products.slice(0, 4).map((product) => (
              <div
                key={product.id}
                className="glass-panel border-white/5 rounded-xl p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <h3 className="serif-heading text-xl text-ivory">
                    <Link href={`/gear/${product.slug}`} className="hover:text-gold-champagne transition">
                      {product.name}
                    </Link>
                  </h3>
                  <p className="text-xs text-muted-gray font-light leading-relaxed">
                    {product.description}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-white/5">
                  <span className="font-mono text-sm font-bold text-gold-champagne">
                    ₹{product.dailyPrice.toLocaleString("en-IN")}/day
                  </span>
                  <Link
                    href={`/gear/${product.slug}`}
                    className="text-xs font-mono uppercase tracking-wider text-ivory hover:text-gold-champagne inline-flex items-center gap-1"
                  >
                    <span>Check Dates</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Location FAQs */}
        {area.faqs.length > 0 && (
          <section className="space-y-4 max-w-4xl">
            <h2 className="serif-heading text-2xl md:text-3xl font-light text-ivory">
              {area.city} Camera Rental FAQs
            </h2>
            <div className="space-y-3">
              {area.faqs.map((faq) => (
                <details
                  key={faq.question}
                  open
                  className="glass-panel border-white/5 rounded-lg p-5"
                >
                  <summary className="font-semibold text-xs sm:text-sm text-ivory cursor-pointer">
                    {faq.question}
                  </summary>
                  <p className="text-xs sm:text-sm text-muted-gray font-light leading-relaxed mt-3 pt-3 border-t border-white/5">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* Other Service Areas */}
        <section className="pt-6 border-t border-white/5">
          <h2 className="text-xs font-mono uppercase tracking-widest text-gold-champagne mb-4">
            Other Supported Karnataka Locations
          </h2>
          <div className="flex flex-wrap gap-2">
            {SERVICE_AREAS.filter((s) => s.slug !== area.slug).map((s) => (
              <Link
                key={s.slug}
                href={`/locations/${s.slug}`}
                className="px-3.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-ivory/80 hover:border-gold-champagne/40 hover:text-gold-champagne transition"
              >
                {s.city}, {s.state}
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
