"use client";

import { useReportWebVitals } from "next/web-vitals";

export function WebVitals() {
  useReportWebVitals((metric) => {
    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.log('[Web Vitals]', metric);
    }

    // Send to analytics endpoint in production
    if (process.env.NODE_ENV === 'production') {
      const url = '/api/analytics/web-vitals';
      const body = JSON.stringify({
        name: metric.name,
        value: metric.value,
        id: metric.id,
        delta: metric.delta,
        rating: metric.rating,
        navigationType: metric.navigationType,
      });

      // Use sendBeacon if available, otherwise fallback to fetch
      if (navigator.sendBeacon) {
        navigator.sendBeacon(url, body);
      } else {
        fetch(url, {
          method: 'POST',
          body,
          keepalive: true,
        }).catch((error) => {
          console.error('[Web Vitals] Failed to send metrics:', error);
        });
      }
    }
  });

  return null;
}
