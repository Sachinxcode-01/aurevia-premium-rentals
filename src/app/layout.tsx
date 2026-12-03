import type { Metadata, Viewport } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/hooks/useCart";
import { ToastProvider } from "@/hooks/useToast";
import { OnlineStatusBanner } from "@/components/ui/OnlineStatusBanner";
import { ChatbotProvider } from "@/components/chatbot/ChatbotProvider";
import FloatingChatLauncher from "@/components/chatbot/FloatingChatLauncher";
import ChatWindow from "@/components/chatbot/ChatWindow";
import { PWARegister } from "@/components/pwa/PWARegister";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Spotlight from "@/components/effects/Spotlight";
import AmbientParticles from "@/components/effects/AmbientParticles";
import FloatingWhatsApp from "@/components/ui/FloatingWhatsApp";
import StickyMobileCTA from "@/components/ui/StickyMobileCTA";
import CookieConsentBanner from "@/components/compliance/CookieConsentBanner";
import StructuredData from "@/components/seo/StructuredData";
import WebVitalsReporter from "@/components/seo/WebVitalsReporter";
import { SEO_CONFIG } from "@/lib/seo/config";
import { resolveAbsoluteAssetUrl } from "@/lib/seo/canonical";
import {
  buildLocalBusinessSchema,
  buildOrganizationSchema,
  buildWebSiteSchema,
} from "@/lib/seo/structured-data";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const googleVerification =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "google2af6b85353900719";
const bingVerification = process.env.NEXT_PUBLIC_BING_VERIFICATION;

export const metadata: Metadata = {
  title: {
    default: SEO_CONFIG.defaultTitle,
    template: SEO_CONFIG.titleTemplate,
  },
  description: SEO_CONFIG.defaultDescription,
  authors: [{ name: SEO_CONFIG.founderName, url: SEO_CONFIG.siteUrl }],
  creator: SEO_CONFIG.founderName,
  publisher: SEO_CONFIG.siteName,
  metadataBase: new URL(SEO_CONFIG.siteUrl),
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/icon.svg",
    apple: "/apple-icon",
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: SEO_CONFIG.shortName,
  },
  openGraph: {
    title: SEO_CONFIG.defaultTitle,
    description: SEO_CONFIG.defaultDescription,
    url: SEO_CONFIG.siteUrl,
    siteName: SEO_CONFIG.siteName,
    images: [
      {
        url: resolveAbsoluteAssetUrl(SEO_CONFIG.defaultOgImage),
        width: 1200,
        height: 630,
        alt: SEO_CONFIG.defaultOgAlt,
      },
    ],
    locale: SEO_CONFIG.locale,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SEO_CONFIG.defaultTitle,
    description: SEO_CONFIG.defaultDescription,
    images: [resolveAbsoluteAssetUrl(SEO_CONFIG.defaultTwitterImage)],
    creator: SEO_CONFIG.twitterCreator,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: googleVerification,
    ...(bingVerification ? { other: { "msvalidate.01": bingVerification } } : {}),
  },
};

export const viewport: Viewport = {
  themeColor: "#080808",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-IN"
      data-scroll-behavior="smooth"
      className={`${playfair.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-obsidian text-ivory font-sans selection:bg-gold-champagne/20 selection:text-ivory">
        <StructuredData
          nodes={[
            buildOrganizationSchema(),
            buildLocalBusinessSchema(),
            buildWebSiteSchema(),
          ]}
        />

        {/* Cinematic noise film grain */}
        <div className="film-grain" />

        {/* Ambient Effects */}
        <Spotlight />
        <AmbientParticles />

        {/* Global providers: Toast → Cart → Chatbot → Page */}
        <ToastProvider>
          <CartProvider>
            <ChatbotProvider>
              <OnlineStatusBanner />
              <PWARegister />
              <div className="flex-1 flex flex-col">
                {children}
              </div>
              {/* Floating AI Chatbot overlay & Floating WhatsApp trigger */}
              <FloatingChatLauncher />
              <ChatWindow />
              <FloatingWhatsApp />
              {/* Sticky Mobile Conversion Bar */}
              <StickyMobileCTA />
              {/* Luxury Cookie & Privacy Consent Banner */}
              <CookieConsentBanner />
            </ChatbotProvider>
          </CartProvider>
        </ToastProvider>
        <WebVitalsReporter />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
