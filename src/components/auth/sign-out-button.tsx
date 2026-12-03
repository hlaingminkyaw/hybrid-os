"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth-client";

export function SignOutButton({
  variant = "outline",
  size = "sm",
  className,
}: {
  variant?: "default" | "outline" | "ghost" | "destructive" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSignOut() {
    setLoading(true);
    try {
      await signOut();
      toast.success("အကောင့်မှ ထွက်ပြီးပါပြီ။");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("အကောင့်မှ ထွက်ရာတွင် အမှားဖြစ်ပွားပါသည်။");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      onClick={handleSignOut}
      disabled={loading}
    >
      <LogOut className="size-4" />
      <span>{loading ? "ထွက်နေသည်..." : "အကောင့်ထွက်မည်"}</span>
    </Button>
  );
}
