import { BUSINESS_CONFIG } from "@/config/business";
import type { FaqItem } from "@/types/seo";

/**
 * Answer-first FAQ library covering core commercial, local, policy, and technical
 * questions for AEO, GEO, and customer clarity. All pricing and policy values are
 * derived directly from `BUSINESS_CONFIG`.
 */
export const AEO_FAQS: FaqItem[] = [
  {
    id: "aeo-where-rent-gadag",
    category: "Locations & Pickup",
    question: "Where can I rent a camera in Gadag?",
    answer: `You can rent professional cameras and filmmaking gear from ${BUSINESS_CONFIG.brand.fullName} at ${BUSINESS_CONFIG.locations.primaryVault.fullAddress}. Reserve online for scheduled studio pickup (${BUSINESS_CONFIG.hours.shortSummary}) or request local delivery in Gadag.`,
  },
  {
    id: "aeo-daily-rental-cost",
    category: "Pricing",
    question: "How much does camera rental cost per day?",
    answer: `Standard full-frame mirrorless camera rentals at AUREVIA start at ₹${BUSINESS_CONFIG.pricing.startingDailyRate} per day (plus ${BUSINESS_CONFIG.pricing.gstRatePercent}% GST). Weekly rates and multi-day package tiers offer lower effective daily pricing, shown transparently before checkout.`,
  },
  {
    id: "aeo-rent-canon-r5",
    category: "Equipment & Booking",
    question: "How can I rent a Canon EOS R5?",
    answer: `Open the Canon EOS R5 listing on AUREVIA, select your pickup and return dates on the live availability calendar, choose any needed add-ons such as extra LP-E6NH batteries or CFexpress cards, complete Digital KYC, and confirm payment via Razorpay or enquire directly via WhatsApp at ${BUSINESS_CONFIG.contact.phoneDisplay}.`,
  },
  {
    id: "aeo-zero-deposit",
    category: "Security Deposit",
    question: "Can I rent a camera without a security deposit?",
    answer: `${BUSINESS_CONFIG.depositPolicy.summary}`,
  },
  {
    id: "aeo-required-documents",
    category: "KYC & Eligibility",
    question: "What documents are required for camera rental?",
    answer: "Renters must provide a valid government-issued photo ID (Aadhaar Card, Driving Licence, or Passport) and matching address verification via AUREVIA's Digital KYC portal, along with an active emergency contact number and signed digital rental agreement.",
  },
  {
    id: "aeo-doorstep-delivery",
    category: "Delivery & Logistics",
    question: "Does AUREVIA provide doorstep delivery?",
    answer: `Yes. AUREVIA delivers gear packed in protective Pelican hard cases across Gadag, Hubballi, and Dharwad for ₹${BUSINESS_CONFIG.deliveryPolicy.localDeliveryFee}, regional Karnataka hubs such as Belagavi and Bengaluru starting at ₹${BUSINESS_CONFIG.deliveryPolicy.regionalDeliveryFee}, or ₹0 for scheduled self-pickup at the Gadag Studio Vault.`,
  },
  {
    id: "aeo-student-rentals",
    category: "KYC & Eligibility",
    question: "Can students rent professional cameras?",
    answer: "Yes. Photography, film, and media students aged 18 or older with a valid government photo ID (Aadhaar, Driving Licence, or Passport) can complete Digital KYC and book equipment. College details can also be noted during checkout.",
  },
  {
    id: "aeo-wedding-camera",
    category: "Gear Selection",
    question: "Which camera is suitable for wedding photography?",
    answer: "For wedding photography and hybrid films, the Canon EOS R5 (45MP full-frame stills, Dual Pixel CMOS AF II, 8-stop IBIS, 8K RAW) excels at portraiture and skin tones, while the Nikon Z8 (45.7MP stacked CMOS, 8K 60p N-RAW, 20fps RAW burst) handles fast-moving ceremonies and low-light action cleanly.",
  },
  {
    id: "aeo-accidental-damage",
    category: "Damage & Policies",
    question: "What happens if rented equipment is damaged?",
    answer: "Every unit is inspected with condition photos before handover and upon return. Optional damage waiver coverage is available during checkout for eligible bookings. Unwaived accidental damage is billed transparently based on authorized manufacturer service repair estimates.",
  },
  {
    id: "aeo-extend-rental",
    category: "Rentals & Extensions",
    question: "Can I extend my camera rental?",
    answer: `Yes, active bookings can be extended subject to calendar availability. Request an extension from your AUREVIA Dashboard or call ${BUSINESS_CONFIG.contact.phoneDisplay} at least 24 hours before your scheduled return cutoff to avoid late fees (₹${BUSINESS_CONFIG.pricing.lateFeeHourlyRate}/hour after a ${BUSINESS_CONFIG.pricing.lateFeeGraceHours}-hour grace period).`,
  },
  {
    id: "aeo-accessories-included",
    category: "Equipment & Booking",
    question: "Are lenses and accessories included?",
    answer: "Camera bodies include standard battery, charger, body cap, and protective transport casing. High-capacity CFexpress memory cards, extra batteries, external monitors, and specialized cinema kits can be selected as add-ons on the product page or booked via Production Kits.",
  },
  {
    id: "aeo-pickup-return-workflow",
    category: "Delivery & Logistics",
    question: "How does equipment pickup and return work?",
    answer: `Show your booking QR pass and 6-digit OTP at ${BUSINESS_CONFIG.locations.primaryVault.shortName} (${BUSINESS_CONFIG.hours.shortSummary}) or receive doorstep delivery. On return, our staff verifies serial numbers, sensor cleanliness, and physical condition before closing the booking and releasing any applicable deposit.`,
  },
];
