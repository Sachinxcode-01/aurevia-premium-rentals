import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/navigation/Footer";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import StructuredData from "@/components/seo/StructuredData";
import { RENTAL_GUIDES, getRentalGuideBySlug } from "@/lib/seo/guides-data";
import { buildGuideMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildFAQSchema,
  buildGuideArticleSchema,
  buildWebPageSchema,
} from "@/lib/seo/structured-data";
import { ArrowRight, CheckCircle2, Clock } from "lucide-react";

interface GuideDetailPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return RENTAL_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: GuideDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getRentalGuideBySlug(slug);
  if (!guide) {
    notFound();
  }
  return buildGuideMetadata(guide);
}

export default async function GuideDetailPage({ params }: GuideDetailPageProps) {
  const { slug } = await params;
  const guide = getRentalGuideBySlug(slug);
  if (!guide) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-obsidian text-ivory flex flex-col">
      <StructuredData
        nodes={[
          buildWebPageSchema({
            title: guide.title,
            description: guide.description,
            path: `/guides/${guide.slug}`,
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Rental Guides", path: "/guides" },
            { name: guide.title, path: `/guides/${guide.slug}` },
          ]),
          buildGuideArticleSchema(guide),
          ...(guide.faqs.length > 0 ? [buildFAQSchema(guide.faqs)] : []),
        ]}
      />
      <Navbar />
      <main className="flex-1 pt-32 pb-20 px-6 md:px-12 max-w-4xl mx-auto w-full space-y-12">
        {/* Article Header */}
        <article className="space-y-10">
          <header className="space-y-4 border-b border-white/5 pb-8">
            <Breadcrumbs
              items={[
                { name: "Home", path: "/" },
                { name: "Rental Guides", path: "/guides" },
                { name: guide.category, path: `/guides/${guide.slug}` },
              ]}
            />
            <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono uppercase tracking-wider text-gold-champagne">
              <span>{guide.category}</span>
              <span className="text-muted-gray inline-flex items-center gap-1">
                <Clock size={12} />
                {guide.readingTimeMinutes} min read
              </span>
              <span className="text-muted-gray">Updated {guide.updatedAt}</span>
            </div>
            <h1 className="serif-heading text-3xl md:text-5xl font-light text-ivory leading-tight">
              {guide.title}
            </h1>
            <p className="text-sm text-muted-gray font-light leading-relaxed">
              {guide.description}
            </p>
          </header>

          {/* Answer-first Quick Summary (AEO / GEO) */}
          <section className="glass-panel-gold border-gold-border rounded-2xl p-6 space-y-2">
            <h2 className="text-xs font-mono uppercase tracking-widest text-gold-champagne">
              Quick Answer
            </h2>
            <p className="text-sm text-ivory/95 leading-relaxed font-light">
              {guide.quickAnswer}
            </p>
          </section>

          {/* Main Content Sections */}
          {guide.sections.map((section) => (
            <section key={section.heading} className="space-y-4">
              <h2 className="serif-heading text-2xl md:text-3xl font-light text-ivory">
                {section.heading}
              </h2>
              {section.paragraphs.map((p) => (
                <p key={p} className="text-sm text-muted-gray leading-relaxed font-light">
                  {p}
                </p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul className="space-y-2.5 pt-2">
                  {section.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5 text-xs sm:text-sm text-ivory/90 font-light">
                      <CheckCircle2 size={15} className="text-gold-champagne shrink-0 mt-0.5" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {/* Comparison Table (when available) */}
          {guide.comparisonRows && guide.comparisonRows.length > 0 && (
            <section className="space-y-4">
              <h2 className="serif-heading text-2xl font-light text-ivory">
                Specification Comparison
              </h2>
              <div className="overflow-x-auto glass-panel border-white/5 rounded-xl">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b border-white/10 text-[11px] font-mono uppercase text-gold-champagne">
                    <tr>
                      <th className="p-4">Specification</th>
                      <th className="p-4">{guide.comparisonRows[0]?.optionALabel || "Canon EOS R5"}</th>
                      <th className="p-4">{guide.comparisonRows[0]?.optionBLabel || "Nikon Z8"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-muted-gray">
                    {guide.comparisonRows.map((row) => (
                      <tr key={row.metric}>
                        <th className="p-4 font-medium text-ivory">{row.metric}</th>
                        <td className="p-4">{row.optionA}</td>
                        <td className="p-4">{row.optionB}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Actionable Checklist */}
          {guide.checklist && guide.checklist.length > 0 && (
            <section className="glass-panel border-white/5 rounded-xl p-6 space-y-4">
              <h2 className="serif-heading text-2xl font-light text-ivory">
                Pre-Shoot Checklist
              </h2>
              <ul className="space-y-2.5">
                {guide.checklist.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-muted-gray">
                    <CheckCircle2 size={15} className="text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Guide FAQs */}
          {guide.faqs.length > 0 && (
            <section className="space-y-4">
              <h2 className="serif-heading text-2xl font-light text-ivory">
                Common Questions
              </h2>
              <div className="space-y-3">
                {guide.faqs.map((faq) => (
                  <details key={faq.question} open className="glass-panel border-white/5 rounded-lg p-5">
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

          {/* Contextual Internal Links */}
          <footer className="pt-8 border-t border-white/5 flex flex-wrap gap-3 text-xs font-mono">
            {guide.relatedGearSlugs.map((gearSlug) => (
              <Link
                key={gearSlug}
                href={`/gear/${gearSlug}`}
                className="px-4 py-2 rounded-lg bg-gold-champagne text-obsidian font-bold uppercase tracking-wider hover:bg-gold-warm transition inline-flex items-center gap-1.5"
              >
                <span>Rent {gearSlug.replace(/-/g, " ")}</span>
                <ArrowRight size={13} />
              </Link>
            ))}
            <Link
              href="/explore"
              className="px-4 py-2 rounded-lg border border-white/15 text-ivory hover:border-gold-champagne transition"
            >
              Browse Full Catalog
            </Link>
            <Link
              href="/locations/gadag"
              className="px-4 py-2 rounded-lg border border-white/15 text-ivory hover:border-gold-champagne transition"
            >
              Gadag Studio Vault
            </Link>
          </footer>
        </article>
      </main>
      <Footer />
    </div>
  );
}
