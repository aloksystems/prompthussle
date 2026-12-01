"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { LoaderCircle } from "lucide-react";
import { authenticatedFetch, getAuthClient } from "@/lib/auth-client";

export function CheckoutButton({ plan, provider = "RAZORPAY" }: { plan: "PRO_MONTHLY" | "PRO_YEARLY"; provider?: "RAZORPAY" | "STRIPE" }) {
  const [loading, setLoading] = useState(false);

  async function checkout() {
    setLoading(true);
    try {
      const { data, error } = await getAuthClient().getSession();
      if (error) throw error;
      if (!data?.user) {
        window.location.assign("/login?next=%2Fupgrade");
        return;
      }
      const response = await authenticatedFetch("/api/checkout/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, provider }),
      });
      const result = await response.json() as { checkoutUrl?: string; error?: string };
      if (!response.ok || !result.checkoutUrl) throw new Error(result.error ?? "Could not start checkout.");
      window.location.assign(result.checkoutUrl);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not start checkout.");
      setLoading(false);
    }
  }

  return <Button onClick={checkout} disabled={loading} className="w-full">{loading && <LoaderCircle size={16} className="animate-spin" />}Continue with {provider === "RAZORPAY" ? "Razorpay" : "Stripe"}</Button>;
}
