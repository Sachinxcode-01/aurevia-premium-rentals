import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { registerHooks } from "node:module";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = process.cwd();

// Enable Node 25 native TypeScript test execution to resolve Next.js `@/*` aliases
// and extensionless relative TypeScript imports.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "@/lib/db/store") {
      return {
        shortCircuit: true,
        url: "data:text/javascript,export const db = { getProducts: async () => [], getCategories: async () => [] };",
      };
    }

    let targetPath = null;

    if (specifier.startsWith("@/")) {
      targetPath = path.join(ROOT, "src", specifier.slice(2));
    } else if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      context.parentURL?.startsWith("file://") &&
      !path.extname(specifier)
    ) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      targetPath = path.resolve(parentDir, specifier);
    }

    if (targetPath) {
      for (const candidate of [
        `${targetPath}.ts`,
        `${targetPath}.tsx`,
        path.join(targetPath, "index.ts"),
        path.join(targetPath, "index.tsx"),
        targetPath,
      ]) {
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
          return {
            shortCircuit: true,
            url: pathToFileURL(candidate).href,
          };
        }
      }
    }

    return nextResolve(specifier, context);
  },
});

const { BUSINESS_CONFIG } = await import("../src/config/business.ts");
const { MOCK_CATEGORIES, MOCK_PRODUCTS } = await import("../src/lib/db/mockData.ts");
const { SEO_CONFIG, SERVICE_AREAS } = await import("../src/lib/seo/config.ts");
const { buildCanonicalUrl, normalizeRoutePath } = await import("../src/lib/seo/canonical.ts");
const {
  buildCategoryMetadata,
  buildGuideMetadata,
  buildMetadata,
  buildPrivateMetadata,
  buildProductMetadata,
  buildServiceAreaMetadata,
} = await import("../src/lib/seo/metadata.ts");
const { isPrivateNoIndexPath, PRIVATE_DISALLOW_PATHS } = await import("../src/lib/seo/robots.ts");
const {
  buildBreadcrumbSchema,
  buildFAQSchema,
  buildGuideArticleSchema,
  buildImageObjectSchema,
  buildJsonLdGraph,
  buildLocalBusinessSchema,
  buildOfferCatalogSchema,
  buildOrganizationSchema,
  buildProductSchema,
  buildServiceSchema,
  buildVideoObjectSchema,
  buildWebPageSchema,
  buildWebSiteSchema,
} = await import("../src/lib/seo/structured-data.ts");
const { validateJsonLdGraph, validateMetadataRecord } = await import("../src/lib/seo/validation.ts");
const { RENTAL_GUIDES } = await import("../src/lib/seo/guides-data.ts");
const { AEO_FAQS } = await import("../src/lib/seo/faq-data.ts");
const { default: robots } = await import("../src/app/robots.ts");
const { default: sitemap } = await import("../src/app/sitemap.ts");

function readSrcFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function collectFiles(dir, extFilter) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full, extFilter));
    } else if (extFilter(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

describe("Crawling & Static File Shadowing Prevention", () => {
  test("public/ does not contain static robots.txt, sitemap.xml, or manifest.json shadowing App Router routes", () => {
    assert.equal(fs.existsSync(path.join(ROOT, "public/robots.txt")), false);
    assert.equal(fs.existsSync(path.join(ROOT, "public/sitemap.xml")), false);
    assert.equal(fs.existsSync(path.join(ROOT, "public/manifest.json")), false);
  });

  test("robots() grants search & AI-search crawlers public access while disallowing private routes", () => {
    const config = robots();
    assert.ok(Array.isArray(config.rules));
    assert.equal(config.sitemap, `${SEO_CONFIG.siteUrl}/sitemap.xml`);

    const googleRule = config.rules.find((r) => r.userAgent === "Googlebot");
    const oaiSearchRule = config.rules.find((r) => r.userAgent === "OAI-SearchBot");
    const gptBotRule = config.rules.find((r) => r.userAgent === "GPTBot");

    assert.ok(googleRule);
    assert.ok(oaiSearchRule);
    assert.ok(gptBotRule);
    assert.equal(oaiSearchRule.allow, "/");
    assert.equal(gptBotRule.disallow, "/");

    for (const priv of PRIVATE_DISALLOW_PATHS) {
      assert.ok(googleRule.disallow.includes(priv), `Googlebot missing disallow ${priv}`);
    }
  });

  test("sitemap() outputs valid canonical public URLs and excludes private/auth routes", async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);

    assert.ok(urls.includes(SEO_CONFIG.siteUrl));
    assert.ok(urls.includes(`${SEO_CONFIG.siteUrl}/explore`));
    assert.ok(urls.includes(`${SEO_CONFIG.siteUrl}/categories`));
    assert.ok(urls.includes(`${SEO_CONFIG.siteUrl}/locations`));
    assert.ok(urls.includes(`${SEO_CONFIG.siteUrl}/guides`));

    for (const cat of MOCK_CATEGORIES) {
      assert.ok(urls.includes(`${SEO_CONFIG.siteUrl}/categories/${cat.slug}`));
    }
    for (const area of SERVICE_AREAS) {
      assert.ok(urls.includes(`${SEO_CONFIG.siteUrl}/locations/${area.slug}`));
    }
    for (const guide of RENTAL_GUIDES) {
      assert.ok(urls.includes(`${SEO_CONFIG.siteUrl}/guides/${guide.slug}`));
    }
    for (const product of MOCK_PRODUCTS) {
      assert.ok(urls.includes(`${SEO_CONFIG.siteUrl}/gear/${product.slug}`));
    }

    for (const u of urls) {
      const pathname = new URL(u).pathname || "/";
      assert.equal(isPrivateNoIndexPath(pathname), false, `Private route leaked into sitemap: ${u}`);
    }

    assert.equal(new Set(urls).size, urls.length, "Sitemap contains duplicate URLs");
  });
});

describe("Canonical URL & Metadata Uniqueness", () => {
  test("buildCanonicalUrl strips queries, hashes, and trailing slashes", () => {
    assert.equal(buildCanonicalUrl("/"), SEO_CONFIG.siteUrl);
    assert.equal(buildCanonicalUrl("/explore/?category=dslr-cameras#top"), `${SEO_CONFIG.siteUrl}/explore`);
    assert.equal(normalizeRoutePath("/gear/canon-eos-r5/"), "/gear/canon-eos-r5");
  });

  test("RootLayout does not hardcode a global canonical URL", () => {
    const layoutSrc = readSrcFile("src/app/layout.tsx");
    assert.equal(/alternates\s*:\s*\{/.test(layoutSrc), false);
    assert.equal(/keywords\s*:/.test(layoutSrc), false);
  });

  test("Public metadata records are unique, canonicalized, and valid", () => {
    const records = [
      ["/", buildMetadata({ absoluteTitle: SEO_CONFIG.defaultTitle, description: SEO_CONFIG.defaultDescription, path: "/" })],
      ["/explore", buildMetadata({ title: "Rent Cameras, Lenses & Cinema Gear in Gadag", description: "Browse calibrated mirrorless cameras, cinema bodies, lenses, stabilizers, and lighting available for daily and weekly rent at AUREVIA in Gadag, Karnataka.", path: "/explore" })],
      ...MOCK_CATEGORIES.map((c) => [`/categories/${c.slug}`, buildCategoryMetadata(c, 1)]),
      ...SERVICE_AREAS.map((a) => [`/locations/${a.slug}`, buildServiceAreaMetadata(a)]),
      ...RENTAL_GUIDES.map((g) => [`/guides/${g.slug}`, buildGuideMetadata(g)]),
      ...MOCK_PRODUCTS.map((p) => [`/gear/${p.slug}`, buildProductMetadata(p)]),
    ];

    const seenTitles = new Set();
    const seenCanonicals = new Set();

    for (const [routePath, meta] of records) {
      const validation = validateMetadataRecord(routePath, meta);
      assert.equal(validation.valid, true, `Metadata issues on ${routePath}: ${JSON.stringify(validation.issues)}`);

      const titleStr =
        typeof meta.title === "string"
          ? meta.title
          : meta.title && typeof meta.title === "object" && "absolute" in meta.title
          ? meta.title.absolute
          : "";

      assert.equal(seenTitles.has(titleStr), false, `Duplicate title: ${titleStr}`);
      seenTitles.add(titleStr);

      const canonical = meta.alternates?.canonical;
      assert.ok(typeof canonical === "string" && canonical.startsWith("https://"));
      assert.equal(seenCanonicals.has(canonical), false, `Duplicate canonical: ${canonical}`);
      seenCanonicals.add(canonical);
    }

    const canonMeta = buildProductMetadata(MOCK_PRODUCTS[0]);
    assert.equal(
      canonMeta.title.absolute,
      "Canon EOS R5 Rental in Gadag | ₹799/Day | AUREVIA"
    );

    const zeroPriceProduct = { ...MOCK_PRODUCTS[0], dailyPrice: 0 };
    const noPriceMeta = buildProductMetadata(zeroPriceProduct);
    assert.equal(noPriceMeta.title.absolute, "Canon EOS R5 Rental in Gadag | AUREVIA");
  });

  test("Private routes enforce noindex protection", () => {
    const privMeta = buildPrivateMetadata("Private", "Private page description for testing.");
    assert.equal(privMeta.robots.index, false);
    assert.equal(privMeta.robots.follow, false);

    assert.equal(isPrivateNoIndexPath("/dashboard"), true);
    assert.equal(isPrivateNoIndexPath("/kyc"), true);
    assert.equal(isPrivateNoIndexPath("/checkout/penalty/123"), true);
    assert.equal(isPrivateNoIndexPath("/return/booking"), true);
    assert.equal(isPrivateNoIndexPath("/return"), false);
    assert.equal(isPrivateNoIndexPath("/gear/canon-eos-r5"), false);

    const kycSrc = readSrcFile("src/app/kyc/page.tsx");
    assert.match(kycSrc, /buildPrivateMetadata/);
  });
});

describe("Schema.org Structured Data Validation", () => {
  test("Global, Product (LeaseOut), Service, FAQ, Guide, Media, and Breadcrumb graphs pass validation", () => {
    const canon = MOCK_PRODUCTS[0];
    const productWithoutReviews = buildProductSchema(canon, {
      brandName: "Canon",
      categoryName: "Mirrorless Cameras",
      approvedReviews: [],
    });
    assert.equal("aggregateRating" in productWithoutReviews, false);

    const productWithReview = buildProductSchema(canon, {
      brandName: "Canon",
      categoryName: "Mirrorless Cameras",
      approvedReviews: [
        {
          id: "rev-1",
          productId: canon.id,
          authorName: "Aravind Sen",
          rating: 5,
          quote: "Clean sensor and reliable handover.",
          isApproved: true,
          createdAt: "2026-10-10T10:00:00Z",
        },
      ],
    });
    assert.ok(productWithReview.aggregateRating);

    const graph = buildJsonLdGraph([
      buildOrganizationSchema(),
      buildLocalBusinessSchema(),
      buildWebSiteSchema(),
      buildWebPageSchema({
        title: SEO_CONFIG.defaultTitle,
        description: SEO_CONFIG.defaultDescription,
        path: "/",
      }),
      buildBreadcrumbSchema([{ name: "Home", path: "/" }]),
      productWithoutReviews,
      productWithReview,
      buildOfferCatalogSchema(MOCK_PRODUCTS, "AUREVIA Catalog", "/explore"),
      buildServiceSchema({
        name: "Gadag Camera Rental",
        description: "Camera rental service in Gadag",
        path: "/locations/gadag",
        area: SERVICE_AREAS[0],
      }),
      buildFAQSchema(AEO_FAQS),
      buildGuideArticleSchema(RENTAL_GUIDES[0]),
      buildImageObjectSchema({
        url: "/assets/canon-sequence/frame-210.jpg",
        caption: "Canon EOS R5",
      }),
      buildVideoObjectSchema({
        name: "Canon EOS R5 Showcase",
        description: "Commercial footage showcase",
        contentUrl: "/assets/videos/canonvideo.mp4",
        thumbnailUrl: "/assets/canon-sequence/frame-210.jpg",
        uploadDate: "2026-10-01",
      }),
    ]);

    const validation = validateJsonLdGraph(graph);
    assert.equal(validation.valid, true, JSON.stringify(validation.issues));
  });
});

describe("Local SEO Consistency, Accessibility & Anti-Regression Audits", () => {
  test("Source files contain zero conflicting support hours, fake hubs, generic names, or past availability dates", () => {
    const srcFiles = collectFiles(path.join(ROOT, "src"), (name) => /\.(ts|tsx)$/.test(name));
    const forbidden = [
      /Canon Camera 1/i,
      /Canon Camera 2/i,
      /Nikon Camera 1/i,
      /Mumbai Flagship Hub/i,
      /24\/7 Concierge Hotline/i,
      /24\/7 Cinematography Support Desk/i,
      /prem@aurevia\.com/i,
      /Live Availability \(Jul 20-23\)/i,
    ];

    for (const filePath of srcFiles) {
      const content = fs.readFileSync(filePath, "utf8");
      for (const pattern of forbidden) {
        assert.equal(
          pattern.test(content),
          false,
          `Found forbidden/inconsistent pattern ${pattern} in ${path.relative(ROOT, filePath)}`
        );
      }
    }
  });

  test("Homepage maintains a single primary H1 and Contact/Footer use centralized address", () => {
    const cinematicText = readSrcFile("src/components/cinematic/CinematicText.tsx");
    const canonSeq = readSrcFile("src/components/cinematic/CanonScrollSequence.tsx");
    const modernHero = readSrcFile("src/components/cinematic/ModernHero.tsx");
    const footer = readSrcFile("src/components/navigation/Footer.tsx");
    const contact = readSrcFile("src/components/pages/ContactClient.tsx");

    assert.equal(/<h1[\s>]/.test(cinematicText), false);
    assert.equal(/<h1[\s>]/.test(canonSeq), false);
    assert.equal((modernHero.match(/<h1[\s>]/g) || []).length, 1);

    assert.match(footer, /BUSINESS_CONFIG\.locations\.primaryVault\.fullAddress/);
    assert.match(contact, /BUSINESS_CONFIG\.locations\.primaryVault\.fullAddress/);
    assert.ok(BUSINESS_CONFIG.locations.primaryVault.fullAddress.includes("Javalli Galli"));
  });

  test("Image elements in src/ define alt attributes", () => {
    const tsxFiles = collectFiles(path.join(ROOT, "src"), (name) => /\.tsx$/.test(name));
    for (const filePath of tsxFiles) {
      const content = fs.readFileSync(filePath, "utf8");
      const matches = [...content.matchAll(/<(Image|img)\b[\s\S]*?\/>/g)];
      for (const m of matches) {
        assert.match(
          m[0],
          /\balt\s*=/,
          `Missing alt attribute on <${m[1]}> in ${path.relative(ROOT, filePath)}`
        );
      }
    }
  });
});
