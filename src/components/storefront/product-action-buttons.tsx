"use client";

import { useState } from "react";
import { MessageCircle, Phone, ShoppingBag } from "lucide-react";

import { OrderInquiryModal } from "@/components/storefront/order-inquiry-modal";
import { Button } from "@/components/ui/button";
import type { StockStatus } from "@/lib/product-constants";

interface ProductActionButtonsProps {
  productSlug: string;
  productTitle: string;
  priceMmk: number;
  shopName: string;
  stockStatus: StockStatus;
  canOrderInPlatform: boolean;
  canDirectContact: boolean;
  messengerUrl: string | null;
  viberPhone: string | null;
  phone: string | null;
}

export function ProductActionButtons({
  productSlug,
  productTitle,
  priceMmk,
  shopName,
  stockStatus,
  canOrderInPlatform,
  canDirectContact,
  messengerUrl,
  viberPhone,
  phone,
}: ProductActionButtonsProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const isOutOfStock = stockStatus === "OUT_OF_STOCK";

  function trackDirectClick(channel: "MESSENGER" | "VIBER" | "PHONE") {
    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productSlug,
        eventType: "DIRECT_CONTACT_CLICK",
        channel,
      }),
      keepalive: true,
    }).catch(() => {});
  }

  return (
    <div className="space-y-3">
      {canOrderInPlatform && (
        <>
          <Button
            type="button"
            size="lg"
            className="w-full"
            disabled={isOutOfStock}
            onClick={() => setModalOpen(true)}
          >
            <ShoppingBag className="size-4" />
            <span>
              {isOutOfStock
                ? "လောလောဆယ် ပစ္စည်းကုန်နေပါသည်"
                : "Website မှ မှာယူမည် (Order / Inquiry)"}
            </span>
          </Button>

          <OrderInquiryModal
            open={modalOpen}
            onOpenChange={setModalOpen}
            productSlug={productSlug}
            productTitle={productTitle}
            priceMmk={priceMmk}
            shopName={shopName}
          />
        </>
      )}

      {canDirectContact && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">
            ဆိုင်နှင့် တိုက်ရိုက်ဆက်သွယ်ရန် (Direct Contact)
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            {messengerUrl && (
              <a
                href={messengerUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackDirectClick("MESSENGER")}
                className="w-full"
              >
                <Button variant="outline" className="w-full">
                  <MessageCircle className="size-4" />
                  <span>Messenger</span>
                </Button>
              </a>
            )}
            {viberPhone && (
              <a
                href={`viber://chat?number=${encodeURIComponent(viberPhone)}`}
                onClick={() => trackDirectClick("VIBER")}
                className="w-full"
              >
                <Button variant="outline" className="w-full">
                  <MessageCircle className="size-4" />
                  <span>Viber</span>
                </Button>
              </a>
            )}
            {phone && (
              <a
                href={`tel:${phone}`}
                onClick={() => trackDirectClick("PHONE")}
                className="w-full"
              >
                <Button variant="secondary" className="w-full">
                  <Phone className="size-4" />
                  <span>ဖုန်းခေါ်မည်</span>
                </Button>
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
