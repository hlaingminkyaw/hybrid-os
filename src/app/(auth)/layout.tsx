import type { ReactNode } from "react";
import Link from "next/link";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/30 px-4 py-10">
      <div className="mb-6 text-center">
        <Link href="/" className="font-heading text-2xl font-bold tracking-tight">
          Hybrid OS
        </Link>
        <p className="mt-1 text-sm text-muted-foreground">
          မြန်မာ Online Shop များအတွက် Marketplace
        </p>
      </div>
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
