"use client";

import { useEffect, useRef } from "react";

export function ProductViewTracker({ productSlug }: { productSlug: string }) {
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;

    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productSlug,
        eventType: "PRODUCT_VIEW",
      }),
      keepalive: true,
    }).catch(() => {});
  }, [productSlug]);

  return null;
}
