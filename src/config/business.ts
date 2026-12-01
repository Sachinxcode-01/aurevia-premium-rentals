/**
 * Centralized AUREVIA Premium Rentals business configuration.
 * Single source of truth for studio locations, operating hours, contact details,
 * deposit policy, delivery zones, and transparent fee rules.
 */

export const BUSINESS_CONFIG = {
  brand: {
    name: "AUREVIA",
    fullName: "AUREVIA Premium Rentals",
    tagline: "High-Performance Cinema & Optical Vault",
    founder: "Prem Mundargi",
    technicalLead: "Sachin",
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://aurevia-premium-rentals.vercel.app",
    adminUrl: process.env.NEXT_PUBLIC_ADMIN_URL || "https://aurevia-premium-rentals-admin-chi.vercel.app",
  },

  contact: {
    phoneDisplay: "+91 96869 09048",
    phoneRaw: "9686909048",
    phoneHref: "tel:+919686909048",
    whatsappNumber: process.env.NEXT_PUBLIC_CONCIERGE_WHATSAPP || "919686909048",
    email: "concierge@aurevia.com",
    founderEmail: "premmundargi135@gmail.com",
    instagramHandle: "@mr__prem___.135",
    instagramUrl:
      "https://www.instagram.com/mr__prem___.135?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==&igsi=ZDNlZDc0MzIxNw==",
    techPhoneDisplay: "+91 98807 62623",
    techPhoneHref: "tel:+919880762623",
    techEmail: "sachiii8827@gmail.com",
    techGithubUrl: "https://github.com/Sachinxcode-01",
  },

  locations: {
    primaryVault: {
      name: "AUREVIA Studio Vault — Gadag",
      shortName: "Gadag Studio Vault",
      street: "Javalli Galli, Gadag Main Road",
      city: "Gadag",
      state: "Karnataka",
      postalCode: "582101",
      country: "India",
      fullAddress: "AUREVIA Studio Vault, Javalli Galli, Gadag Main Road, Gadag, Karnataka 582101, India",
    },
    serviceHubs: ["Gadag", "Hubli", "Dharwad", "Belagavi", "Bengaluru"] as const,
    serviceSummary: "Gadag Vault (Primary Hub) • Hubli • Dharwad • Belagavi • Bengaluru Dispatch",
  },

  hours: {
    days: "Monday – Sunday",
    openTime: "07:00 AM",
    closeTime: "10:00 PM",
    timezone: "IST",
    summary: "Monday – Sunday, 07:00 AM – 10:00 PM IST (365 days)",
    shortSummary: "Mon – Sun, 07:00 AM – 10:00 PM IST",
  },

  pricing: {
    currency: "INR",
    currencySymbol: "₹",
    startingDailyRate: 799,
    gstRatePercent: 18,
    cgstRatePercent: 9,
    sgstRatePercent: 9,
    defaultDeliveryFee: 500,
    lateFeeGraceHours: 1,
    lateFeeHourlyRate: 150,
    lateFeeDailyFallbackRate: 999,
  },

  depositPolicy: {
    zeroDepositForVerifiedKyc: true,
    headline: "Zero Security Deposit (KYC-Verified)",
    summary:
      "Verified filmmakers with approved Digital KYC pay ₹0 security deposit on standard equipment rentals. Unverified or specialized cinema package orders may require a refundable security deposit shown transparently at checkout.",
    defaultUnverifiedDeposit: 5000,
  },

  deliveryPolicy: {
    serviceableCities: [
      "Gadag",
      "Hubli",
      "Dharwad",
      "Belagavi",
      "Bengaluru",
      "Bangalore",
      "Mysuru",
      "Mangaluru",
      "Shivamogga",
      "Davangere",
    ],
    localCities: ["Gadag", "Hubli", "Dharwad"],
    localDeliveryFee: 300,
    regionalDeliveryFee: 500,
    expressDeliveryFee: 900,
  },

  cancellationPolicy: {
    fullRefundHours: 48,
    partialRefundHours: 24,
    partialRefundPercent: 50,
  },
} as const;

export function getAdminLoginUrl(baseOverride?: string): string {
  const base = (baseOverride || BUSINESS_CONFIG.brand.adminUrl).replace(/\/+$/, "");
  return base.endsWith("/admin-login") ? base : `${base}/admin-login`;
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BUSINESS_CONFIG.contact.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function isServiceableCity(cityOrAddress: string): boolean {
  const normalized = cityOrAddress.trim().toLowerCase();
  if (!normalized) return false;
  return BUSINESS_CONFIG.deliveryPolicy.serviceableCities.some((city) =>
    normalized.includes(city.toLowerCase())
  );
}
