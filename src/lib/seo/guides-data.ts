import { BUSINESS_CONFIG } from "@/config/business";
import type { RentalGuide } from "@/types/seo";

export const RENTAL_GUIDES: RentalGuide[] = [
  {
    slug: "camera-rental-guide-gadag",
    title: "Complete Camera Rental Guide in Gadag & North Karnataka",
    seoTitle: "Camera Rental Guide in Gadag & North Karnataka",
    description:
      "Step-by-step guide to renting professional cameras in Gadag, Hubballi, and Dharwad: pricing structure, KYC documents, zero-deposit rules, pickup hours, and return inspection.",
    category: "Local Rental Guide",
    readingTimeMinutes: 5,
    publishedAt: "2026-10-01",
    updatedAt: "2026-12-01",
    quickAnswer: `To rent a professional camera in Gadag from AUREVIA, browse live availability online, verify your government ID through Digital KYC (unlocking ₹0 security deposit on standard equipment), and either pick up at ${BUSINESS_CONFIG.locations.primaryVault.fullAddress} (${BUSINESS_CONFIG.hours.shortSummary}) or schedule Pelican-cased delivery across Gadag, Hubballi, Dharwad, Belagavi, and Bengaluru.`,
    sections: [
      {
        heading: "1. Understand Pricing, GST, and Multi-Day Savings",
        paragraphs: [
          `Standard mirrorless bodies at AUREVIA start at ₹${BUSINESS_CONFIG.pricing.startingDailyRate} per day plus ${BUSINESS_CONFIG.pricing.gstRatePercent}% GST (${BUSINESS_CONFIG.pricing.cgstRatePercent}% CGST + ${BUSINESS_CONFIG.pricing.sgstRatePercent}% SGST). Weekly rentals and multi-day production kits reduce your effective daily cost compared to single-day bookings.`,
        ],
        bullets: [
          `Studio pickup at Gadag Vault: ₹0 delivery fee`,
          `Local Gadag, Hubballi & Dharwad delivery: ₹${BUSINESS_CONFIG.deliveryPolicy.localDeliveryFee}`,
          `Regional Belagavi & Bengaluru dispatch: ₹${BUSINESS_CONFIG.deliveryPolicy.regionalDeliveryFee} (express ₹${BUSINESS_CONFIG.deliveryPolicy.expressDeliveryFee})`,
          `Full refund if cancelled ${BUSINESS_CONFIG.cancellationPolicy.fullRefundHours}+ hours before pickup; ${BUSINESS_CONFIG.cancellationPolicy.partialRefundPercent}% refund between ${BUSINESS_CONFIG.cancellationPolicy.partialRefundHours}–${BUSINESS_CONFIG.cancellationPolicy.fullRefundHours} hours`,
        ],
      },
      {
        heading: "2. Complete Digital KYC for Zero Security Deposit",
        paragraphs: [
          BUSINESS_CONFIG.depositPolicy.summary,
          "Verification requires a valid government-issued photo ID (Aadhaar Card, Driving Licence, or Passport) matching your booking profile. Completing KYC ahead of your shoot speeds up studio counter handover via QR code and 6-digit OTP.",
        ],
      },
      {
        heading: "3. Pre-Rental Inspection & Return Protocol",
        paragraphs: [
          `Every camera leaves the Gadag Studio Vault with documented condition checks, sensor cleaning, and charged batteries. When returning gear, allow 10–15 minutes for serial number verification and physical inspection. A ${BUSINESS_CONFIG.pricing.lateFeeGraceHours}-hour grace period applies before ₹${BUSINESS_CONFIG.pricing.lateFeeHourlyRate}/hour late fees begin.`,
        ],
      },
    ],
    checklist: [
      "Confirm exact pickup and return dates on the availability calendar",
      "Upload Aadhaar, Driving Licence, or Passport in Digital KYC before pickup",
      "Check whether you need CFexpress media cards or extra batteries as add-ons",
      "Save your booking QR pass and 6-digit OTP for studio handover",
    ],
    faqs: [
      {
        question: "What are AUREVIA's studio pickup hours in Gadag?",
        answer: `${BUSINESS_CONFIG.hours.summary} by confirmed appointment.`,
      },
      {
        question: "Can I book online and pay via UPI?",
        answer: "Yes. Checkout is powered by Razorpay supporting UPI, cards, and net banking with GST invoices.",
      },
    ],
    relatedGearSlugs: ["canon-eos-r5", "nikon-z8"],
    relatedCategorySlugs: ["mirrorless-cameras", "cinema-cameras", "professional-lenses"],
  },
  {
    slug: "canon-eos-r5-vs-nikon-z8",
    title: "Canon EOS R5 vs Nikon Z8: Which Full-Frame Camera Should You Rent?",
    seoTitle: "Canon EOS R5 vs Nikon Z8 Rental Comparison",
    description:
      "Compare Canon EOS R5 and Nikon Z8 specs, 8K video formats, autofocus, stabilization, weight, and rental rates in Gadag to choose the right body for your shoot.",
    category: "Camera Comparison",
    readingTimeMinutes: 6,
    publishedAt: "2026-10-15",
    updatedAt: "2026-12-01",
    quickAnswer:
      "Both the Canon EOS R5 and Nikon Z8 rent for ₹799/day at AUREVIA. Choose the Canon EOS R5 (738g, 8-stop IBIS, Dual Pixel CMOS AF II) for lighter handheld weddings, portraits, and RF lens ecosystems; choose the Nikon Z8 (910g stacked CMOS, 8K 60p N-RAW, 20fps RAW electronic shutter) for high-speed action, wildlife, and minimal rolling shutter.",
    sections: [
      {
        heading: "Stills Resolution & Dynamic Performance",
        paragraphs: [
          "Both bodies deliver flagship full-frame detail (45MP on the Canon EOS R5 vs 45.7MP stacked CMOS on the Nikon Z8). The R5's lighter 738g chassis and 8-stop coordinated IBIS make long wedding or handheld commercial days noticeably easier.",
          "The Nikon Z8's stacked CMOS readout practically eliminates rolling shutter distortion during silent electronic shutter bursts up to 20 fps RAW (120 fps JPEG), making it ideal for sports, wildlife, and rapid panning.",
        ],
      },
      {
        heading: "8K Video & Hybrid Production",
        paragraphs: [
          "The Canon EOS R5 records internal 8K RAW up to 30fps with rich skin-tone color science. The Nikon Z8 steps further on frame rates with internal 8K 60p N-RAW recording and deep-learning subject detection.",
        ],
      },
    ],
    comparisonRows: [
      {
        metric: "Daily Rental Rate",
        optionALabel: "Canon EOS R5",
        optionA: "₹799 / day (₹4,999 / week)",
        optionBLabel: "Nikon Z8",
        optionB: "₹799 / day (₹4,999 / week)",
      },
      {
        metric: "Sensor",
        optionA: "45MP Full-Frame CMOS",
        optionB: "45.7MP Stacked CMOS",
      },
      {
        metric: "Internal Video",
        optionA: "8K RAW Internal",
        optionB: "8K 60p N-RAW Internal",
      },
      {
        metric: "In-Body Stabilization",
        optionA: "8-stops IBIS",
        optionB: "5.5-stops IBIS",
      },
      {
        metric: "ISO Range",
        optionA: "100 – 51,200",
        optionB: "64 – 25,600",
      },
      {
        metric: "Body Weight",
        optionA: "738g",
        optionB: "910g",
      },
    ],
    faqs: [
      {
        question: "Which camera is better for wedding photography in Gadag?",
        answer:
          "For all-day handheld wedding photography and portraits, the Canon EOS R5 is lighter (738g) and offers 8 stops of IBIS. For fast-paced stage performances or high-frame-rate 8K video, the Nikon Z8 is equally strong at the same ₹799/day rate.",
      },
    ],
    relatedGearSlugs: ["canon-eos-r5", "nikon-z8"],
    relatedCategorySlugs: ["mirrorless-cameras", "gimbals"],
  },
  {
    slug: "wedding-shoot-equipment-checklist",
    title: "Wedding Photography & Cinematography Equipment Checklist",
    seoTitle: "Wedding Shoot Camera & Gear Checklist",
    description:
      "Practical camera body, lens, stabilizer, audio, battery, and memory card checklist for Indian wedding photographers and cinematographers.",
    category: "Production Checklist",
    readingTimeMinutes: 5,
    publishedAt: "2026-10-20",
    updatedAt: "2026-12-01",
    quickAnswer:
      "A reliable wedding kit pairs at least one primary full-frame body (such as Canon EOS R5 or Nikon Z8), a backup body or second shooter rig, fast f/2.8 or prime lenses, a 3-axis gimbal, wireless lavalier audio for vows, high-speed CFexpress cards, and 3+ spare batteries per body.",
    sections: [
      {
        heading: "Primary & Backup Camera Bodies",
        paragraphs: [
          "Indian weddings run 10–14 hours across harsh daylight mandaps and dimly lit sangeet stages. Dual card slots, strong high-ISO performance, and reliable eye-tracking autofocus prevent missed moments during pheras and varmala exchanges.",
        ],
      },
      {
        heading: "Power, Media, and Lighting Redundancy",
        paragraphs: [
          "8K or 4K high-bitrate video fills memory cards quickly and drains batteries faster than stills shooting. Use AUREVIA's Power & Media Runtime Calculator before booking to size CFexpress capacity and spare LP-E6NH or V-Mount batteries accurately.",
        ],
      },
    ],
    checklist: [
      "Primary full-frame body (Canon EOS R5 or Nikon Z8) + backup body",
      "24-70mm f/2.8 standard zoom + 50mm or 85mm fast prime for portraits",
      "High-speed CFexpress Type B cards (512GB+) and dual card backups",
      "Minimum 3–4 charged batteries per camera body plus rapid charger",
      "3-axis gimbal stabilizer for reception and baraat motion shots",
      "Wireless audio recorder / lavaliers for vows and speeches",
      "Continuous LED key light with softbox for indoor haldi & reception venues",
    ],
    faqs: [
      {
        question: "How many days should I book for a 2-day wedding?",
        answer:
          "Book pickup for the evening before day 1 (or morning-of at 07:00 AM IST) through the morning after your final ceremony so you have buffer time for data backup and safe return.",
      },
    ],
    relatedGearSlugs: ["canon-eos-r5", "nikon-z8"],
    relatedCategorySlugs: ["mirrorless-cameras", "lighting", "audio", "gimbals"],
  },
  {
    slug: "lens-selection-guide",
    title: "How to Choose Lenses & Focal Lengths for Your Production",
    seoTitle: "Camera Lens Selection & Sensor Coverage Guide",
    description:
      "Learn how focal length, T-stop/f-stop, sensor format (Full Frame vs Super 35), and anamorphic squeeze affect framing before renting lenses.",
    category: "Optics & Pre-Vis",
    readingTimeMinutes: 5,
    publishedAt: "2026-11-01",
    updatedAt: "2026-12-01",
    quickAnswer:
      "Match your lens image circle to your camera sensor first: full-frame and VistaVision sensors need large-format coverage (43.3mm+ diagonal) to avoid vignetting, whereas Super 35 bodies apply roughly a 1.45x–1.5x crop factor. Test exact framing in AUREVIA's Lens & Sensor Coverage Lab before booking.",
    sections: [
      {
        heading: "1. Sensor Size & Crop Factor",
        paragraphs: [
          "A 35mm lens on a 36×24mm full-frame body gives roughly a 54.4° horizontal field of view. The same 35mm lens on a Super 35 cinema sensor frames closer to a 50mm full-frame equivalent due to the smaller sensor width.",
        ],
      },
      {
        heading: "2. Zoom Versatility vs Prime Speed",
        paragraphs: [
          "Use a 24-70mm f/2.8 zoom for run-and-gun documentaries, weddings, and tight schedules where lens swaps cost time. Choose fast T1.5–f/1.2 primes or 1.33x–2.0x anamorphic glass for controlled narrative scenes requiring shallow depth of field and cinematic bokeh.",
        ],
      },
    ],
    checklist: [
      "Verify camera mount compatibility (RF, Z, E, PL, or LPL)",
      "Check image circle diameter against your camera's open-gate sensor diagonal",
      "Confirm matte box front diameter (e.g., 80mm, 95mm, or 114mm cine fronts)",
      "Verify gimbal payload capacity when pairing heavy cine primes",
    ],
    faqs: [
      {
        question: "Can I preview focal length and depth of field before renting?",
        answer:
          "Yes. Use AUREVIA's free Optical Sensor & Anamorphic FOV Simulator and Lens & Sensor Lab tools to test focal lengths, T-stops, and crop factors across sensor formats.",
      },
    ],
    relatedGearSlugs: ["canon-eos-r5", "nikon-z8"],
    relatedCategorySlugs: ["professional-lenses", "cinema-cameras"],
  },
];

export function getRentalGuideBySlug(slug: string): RentalGuide | undefined {
  return RENTAL_GUIDES.find((g) => g.slug === slug);
}
