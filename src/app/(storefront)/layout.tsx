import type { ReactNode } from "react";

import { StorefrontFooter } from "@/components/layouts/storefront-footer";
import { StorefrontNavbar } from "@/components/layouts/storefront-navbar";

export default function StorefrontLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <StorefrontNavbar />
      <div className="flex-1">{children}</div>
      <StorefrontFooter />
    </div>
  );
}
