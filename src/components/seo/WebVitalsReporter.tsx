"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { useReportWebVitals } from "next/web-vitals";
import {
  classifyReferrer,
  hasAnalyticsConsent,
  trackSeoEvent,
} from "@/lib/seo/analytics";

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "";

export default function WebVitalsReporter() {
  const [consented, setConsented] = useState(false);

  useEffect(() => {
    setConsented(hasAnalyticsConsent());

    const handleConsentUpdate = () => {
      setConsented(hasAnalyticsConsent());
    };
    window.addEventListener("aurevia-cookie-consent-updated", handleConsentUpdate);

    if (hasAnalyticsConsent() && document.referrer) {
      const refInfo = classifyReferrer(document.referrer);
      if (refInfo.channel === "ai_search") {
        trackSeoEvent("ai_referral_detected", {
          ai_engine: refInfo.source,
          landing_path: window.location.pathname,
        });
      } else if (refInfo.channel === "organic_search") {
        trackSeoEvent("organic_search_landing", {
          search_engine: refInfo.source,
          landing_path: window.location.pathname,
        });
      }
    }

    return () => {
      window.removeEventListener("aurevia-cookie-consent-updated", handleConsentUpdate);
    };
  }, []);

  useReportWebVitals((metric) => {
    if (!hasAnalyticsConsent()) return;
    trackSeoEvent("web_vital", {
      metric_name: metric.name,
      metric_value: Math.round(
        metric.name === "CLS" ? metric.value * 1000 : metric.value
      ),
      metric_rating: metric.rating || "unknown",
    });
  });

  if (!GA_MEASUREMENT_ID || !consented) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`}
        strategy="afterInteractive"
      />
      <Script id="aurevia-ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}', {
            anonymize_ip: true,
            send_page_view: true
          });
        `}
      </Script>
    </>
  );
}
