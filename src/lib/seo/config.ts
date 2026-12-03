import { BUSINESS_CONFIG } from "@/config/business";
import type { ServiceAreaConfig } from "@/types/seo";

function stripTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

export const SEO_CONFIG = {
  siteUrl: stripTrailingSlash(
    process.env.NEXT_PUBLIC_SITE_URL || BUSINESS_CONFIG.brand.siteUrl
  ),
  siteName: BUSINESS_CONFIG.brand.fullName,
  shortName: BUSINESS_CONFIG.brand.name,
  tagline: BUSINESS_CONFIG.brand.tagline,
  founderName: BUSINESS_CONFIG.brand.founder,
  locale: "en_IN",
  language: "en-IN",
  defaultTitle: "Camera Rental in Gadag, Karnataka | AUREVIA Premium Rentals",
  titleTemplate: "%s | AUREVIA Premium Rentals",
  defaultDescription:
    "Rent professional cameras, cinema lenses, lighting and filmmaking equipment from AUREVIA in Gadag, Karnataka. Browse gear, check rental prices and book online.",
  defaultOgImage: "/opengraph-image",
  defaultTwitterImage: "/twitter-image",
  defaultOgAlt: "AUREVIA Premium Rentals — Camera & Cinema Equipment Vault in Gadag, Karnataka",
  twitterCreator: "@aurevia_rentals",
  contact: {
    phone: BUSINESS_CONFIG.contact.phoneDisplay,
    telephoneE164: "+919686909048",
    email: BUSINESS_CONFIG.contact.email,
    founderEmail: BUSINESS_CONFIG.contact.founderEmail,
    whatsappNumber: BUSINESS_CONFIG.contact.whatsappNumber,
  },
  address: {
    name: BUSINESS_CONFIG.locations.primaryVault.name,
    street: BUSINESS_CONFIG.locations.primaryVault.street,
    city: BUSINESS_CONFIG.locations.primaryVault.city,
    state: BUSINESS_CONFIG.locations.primaryVault.state,
    postalCode: BUSINESS_CONFIG.locations.primaryVault.postalCode,
    countryCode: "IN",
    countryName: BUSINESS_CONFIG.locations.primaryVault.country,
    fullAddress: BUSINESS_CONFIG.locations.primaryVault.fullAddress,
    geo: {
      latitude: 15.4319,
      longitude: 75.6318,
    },
    mapsQueryUrl:
      "https://www.google.com/maps/search/?api=1&query=Javalli+Galli,+Gadag+Main+Road,+Gadag,+Karnataka+582101,+India",
  },
  hours: {
    days: BUSINESS_CONFIG.hours.days,
    opens24h: "07:00",
    closes24h: "22:00",
    summary: BUSINESS_CONFIG.hours.summary,
    shortSummary: BUSINESS_CONFIG.hours.shortSummary,
  },
  sameAs: [
    "https://www.instagram.com/mr__prem___.135",
  ],
  ids: {
    website: "#website",
    organization: "#organization",
    localBusiness: "#localbusiness",
  },
} as const;

/**
 * Genuine service areas supported from the Gadag Studio Vault.
 * No fabricated physical branch offices are claimed outside Gadag.
 */
export const SERVICE_AREAS: ServiceAreaConfig[] = [
  {
    slug: "gadag",
    city: "Gadag",
    alternateNames: ["Gadag-Betageri"],
    state: "Karnataka",
    regionLabel: "Primary Studio Vault & Dispatch Hub",
    isPrimaryHub: true,
    pickupAvailable: true,
    deliveryFeeInr: BUSINESS_CONFIG.deliveryPolicy.localDeliveryFee,
    expressDeliveryFeeInr: BUSINESS_CONFIG.deliveryPolicy.expressDeliveryFee,
    deliveryEta: "Same-day pickup or local delivery within 2–4 hours",
    headline: "Camera & Cinema Equipment Rental in Gadag, Karnataka",
    summary:
      "Rent professional full-frame cameras, cinema bodies, lenses, and accessories directly from AUREVIA's primary Studio Vault at Javalli Galli, Gadag Main Road. Schedule studio pickup by appointment or request local Pelican flight-case delivery.",
    coverageDetails: [
      "Direct Studio Vault pickup by appointment at Javalli Galli, Gadag Main Road, Gadag 582101",
      "Same-day local equipment dispatch across Gadag-Betageri and nearby venues",
      "Pre-handover sensor inspection, battery charging, and serial verification before release",
      "Transparent daily and weekly INR pricing with optional Razorpay online booking",
    ],
    pickupNotes:
      "Self-pickup is available Monday to Sunday between 07:00 AM and 10:00 PM IST by confirmed appointment and OTP verification.",
    popularUseCases: [
      "Wedding & pre-wedding photography across Gadag district",
      "Commercial brand shoots and regional documentary production",
      "Event coverage, cultural festivals, and short film projects",
    ],
    faqs: [
      {
        question: "Where can I pick up a rented camera in Gadag?",
        answer:
          `You can collect confirmed bookings by appointment at ${BUSINESS_CONFIG.locations.primaryVault.fullAddress} between ${BUSINESS_CONFIG.hours.shortSummary}.`,
      },
      {
        question: "What is the local delivery fee within Gadag?",
        answer:
          `Local studio-to-venue delivery in Gadag is ₹${BUSINESS_CONFIG.deliveryPolicy.localDeliveryFee}, or ₹0 when you choose scheduled self-pickup at the Gadag Studio Vault.`,
      },
    ],
  },
  {
    slug: "hubballi",
    city: "Hubballi",
    alternateNames: ["Hubli"],
    state: "Karnataka",
    regionLabel: "Twin-City Regional Dispatch Zone",
    isPrimaryHub: false,
    pickupAvailable: false,
    deliveryFeeInr: BUSINESS_CONFIG.deliveryPolicy.localDeliveryFee,
    expressDeliveryFeeInr: BUSINESS_CONFIG.deliveryPolicy.expressDeliveryFee,
    deliveryEta: "Same-day or next-morning dispatch from Gadag Vault (~60 km)",
    headline: "Camera & Cinema Gear Rental Delivery to Hubballi (Hubli)",
    summary:
      "AUREVIA dispatches calibrated camera bodies and production kits from our Gadag Studio Vault to Hubballi (Hubli) shoots in shockproof Pelican flight cases. Ideal for commercial crews, wedding filmmakers, and corporate media teams in Hubballi.",
    coverageDetails: [
      "Direct dispatch from our Gadag Studio Vault to Hubballi studios, hotels, and shoot venues",
      `Local twin-city corridor delivery rate of ₹${BUSINESS_CONFIG.deliveryPolicy.localDeliveryFee}`,
      "Zero security deposit available for KYC-verified filmmakers on standard equipment",
      "Option to collect directly from our Gadag Vault (~1 hour drive) with ₹0 delivery fee",
    ],
    pickupNotes:
      "AUREVIA does not operate a walk-in retail storefront in Hubballi; gear is dispatched from our Gadag Studio Vault or collected in Gadag by appointment.",
    popularUseCases: [
      "Corporate and industrial filmmaking across Hubballi",
      "Destination weddings and multi-cam reception coverage",
      "Music videos and commercial ad shoots in North Karnataka",
    ],
    faqs: [
      {
        question: "How does camera rental delivery work for Hubballi shoots?",
        answer:
          `Equipment is pre-inspected at our Gadag Studio Vault, packed in Pelican hard cases, and dispatched to your Hubballi address for ₹${BUSINESS_CONFIG.deliveryPolicy.localDeliveryFee}. You can also pick up in Gadag for ₹0 delivery charge.`,
      },
      {
        question: "How far in advance should Hubballi crews book?",
        answer:
          "Book at least 24 hours ahead and complete Digital KYC so dispatch and handover slots can be scheduled smoothly.",
      },
    ],
  },
  {
    slug: "dharwad",
    city: "Dharwad",
    state: "Karnataka",
    regionLabel: "North Karnataka University & Production Corridor",
    isPrimaryHub: false,
    pickupAvailable: false,
    deliveryFeeInr: BUSINESS_CONFIG.deliveryPolicy.localDeliveryFee,
    expressDeliveryFeeInr: BUSINESS_CONFIG.deliveryPolicy.expressDeliveryFee,
    deliveryEta: "Same-day or scheduled next-day delivery from Gadag Vault",
    headline: "Professional Camera Rental Service for Dharwad",
    summary:
      "Book full-frame mirrorless cameras and cinema packages from AUREVIA with direct dispatch from Gadag to Dharwad. Designed for independent filmmakers, university media projects, and wedding photographers across Dharwad.",
    coverageDetails: [
      `Twin-city corridor dispatch from Gadag Studio Vault to Dharwad at ₹${BUSINESS_CONFIG.deliveryPolicy.localDeliveryFee}`,
      "Online date availability checks and GST-compliant commercial invoicing",
      "Student and independent creator bookings supported with valid government ID and KYC clearance",
    ],
    pickupNotes:
      "All equipment originates from our Gadag Studio Vault. Studio pickup in Gadag is free; doorstep delivery to Dharwad is scheduled after booking confirmation.",
    popularUseCases: [
      "Documentary and academic film productions in Dharwad",
      "Wedding cinematography and candid photography",
      "Event and portrait studio sessions",
    ],
    faqs: [
      {
        question: "Can students in Dharwad rent cameras from AUREVIA?",
        answer:
          "Yes. Students and independent creators aged 18+ with valid government photo ID (Aadhaar, Driving Licence, or Passport) can complete Digital KYC to book equipment.",
      },
      {
        question: "Is there a physical AUREVIA branch in Dharwad?",
        answer:
          "Our physical studio vault is located in Gadag (Javalli Galli, Gadag Main Road). Dharwad orders are fulfilled via scheduled doorstep delivery from Gadag.",
      },
    ],
  },
  {
    slug: "belagavi",
    city: "Belagavi",
    alternateNames: ["Belgaum"],
    state: "Karnataka",
    regionLabel: "Regional North-West Karnataka Dispatch",
    isPrimaryHub: false,
    pickupAvailable: false,
    deliveryFeeInr: BUSINESS_CONFIG.deliveryPolicy.regionalDeliveryFee,
    expressDeliveryFeeInr: BUSINESS_CONFIG.deliveryPolicy.expressDeliveryFee,
    deliveryEta: "Next-day regional flight-case dispatch from Gadag Vault",
    headline: "Camera & Production Gear Dispatch for Belagavi (Belgaum)",
    summary:
      "AUREVIA supports production crews and photographers in Belagavi with multi-day camera rentals dispatched in protective Pelican cases from our Gadag Studio Vault.",
    coverageDetails: [
      `Regional Karnataka dispatch fee of ₹${BUSINESS_CONFIG.deliveryPolicy.regionalDeliveryFee} from Gadag Studio Vault`,
      "Multi-day rental packages ideal for 2-day to 7-day commercial and wedding schedules",
      "Dedicated support via phone and WhatsApp during 07:00 AM – 10:00 PM IST",
    ],
    pickupNotes:
      "Belagavi shoots are served via scheduled regional courier/dispatch from our Gadag Vault. Multi-day lead time of 24–48 hours is recommended.",
    popularUseCases: [
      "Multi-day destination wedding coverage around Belagavi",
      "Regional documentary and travel filmmaking",
      "Commercial photography campaigns",
    ],
    faqs: [
      {
        question: "What is the delivery charge for Belagavi rentals?",
        answer:
          `Regional dispatch to Belagavi from our Gadag Studio Vault is ₹${BUSINESS_CONFIG.deliveryPolicy.regionalDeliveryFee}, with express options available for urgent production schedules.`,
      },
    ],
  },
  {
    slug: "bengaluru",
    city: "Bengaluru",
    alternateNames: ["Bangalore"],
    state: "Karnataka",
    regionLabel: "Scheduled Statewide Dispatch",
    isPrimaryHub: false,
    pickupAvailable: false,
    deliveryFeeInr: BUSINESS_CONFIG.deliveryPolicy.regionalDeliveryFee,
    expressDeliveryFeeInr: BUSINESS_CONFIG.deliveryPolicy.expressDeliveryFee,
    deliveryEta: "Scheduled 24–48 hour statewide flight-case dispatch",
    headline: "Camera Equipment Dispatch to Bengaluru (Bangalore)",
    summary:
      "Need calibrated flagship mirrorless bodies or multi-day production kits in Bengaluru? AUREVIA provides scheduled Pelican-cased dispatch from our Gadag Studio Vault with transparent INR rates and GST billing.",
    coverageDetails: [
      `Regional dispatch fee starting at ₹${BUSINESS_CONFIG.deliveryPolicy.regionalDeliveryFee} (express tier ₹${BUSINESS_CONFIG.deliveryPolicy.expressDeliveryFee})`,
      "GST-compliant invoicing for Bengaluru agencies, production houses, and corporate shoots",
      "Pre-shipment sensor cleaning and inspection log for every dispatched unit",
    ],
    pickupNotes:
      "AUREVIA's studio vault is based in Gadag, Karnataka. Bengaluru bookings are fulfilled via scheduled flight-case dispatch—please book 48 hours in advance.",
    popularUseCases: [
      "Commercial production and brand film shoots in Bengaluru",
      "Multi-day documentary and corporate event coverage",
      "High-resolution fashion and editorial photography",
    ],
    faqs: [
      {
        question: "Does AUREVIA have a walk-in office in Bengaluru?",
        answer:
          "No. AUREVIA operates its physical Studio Vault in Gadag, Karnataka, and fulfills Bengaluru orders via scheduled Pelican-cased dispatch.",
      },
      {
        question: "Do you provide GST invoices for Bengaluru production companies?",
        answer:
          `Yes, all AUREVIA rentals include transparent ${BUSINESS_CONFIG.pricing.gstRatePercent}% GST breakdown (${BUSINESS_CONFIG.pricing.cgstRatePercent}% CGST + ${BUSINESS_CONFIG.pricing.sgstRatePercent}% SGST) and digital invoices in your dashboard.`,
      },
    ],
  },
];

export function getServiceAreaBySlug(slug: string): ServiceAreaConfig | undefined {
  const normalized = slug.trim().toLowerCase();
  return SERVICE_AREAS.find(
    (area) =>
      area.slug === normalized ||
      area.alternateNames?.some((alt) => alt.toLowerCase() === normalized)
  );
}
