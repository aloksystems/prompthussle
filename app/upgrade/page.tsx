import type { Metadata } from "next";
import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { CheckoutButton } from "@/app/upgrade/checkout-button";
import { ProStatus } from "@/app/upgrade/pro-status";

export const metadata: Metadata = { title: "PromptHussle Pro" };

const benefits = [
  "Unlimited prompt copies",
  "Exclusive and early-access festival looks",
  "Clean HD example images",
  "Ad-free browsing",
  "New festive drops every week",
];

export default async function UpgradePage({ searchParams }: { searchParams: { prompt?: string; success?: string; cancelled?: string } }) {
  return (
    <section className="mx-auto max-w-page px-4 py-12 md:px-6 lg:px-8">
      {searchParams.success && <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800">Payment received. Your Pro status will activate as soon as the payment provider confirms it.</div>}
      {searchParams.cancelled && <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-900">Checkout was cancelled. No payment was made.</div>}
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-4 py-2 text-xs font-bold tracking-wide text-premium"><Sparkles size={14} /> PROMPTHUSSLE PRO</span>
        <h1 className="mt-5 font-heading text-4xl font-bold sm:text-5xl">More looks. More magic.<br />More you.</h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-muted">Go beyond the basics with exclusive festival prompts, unlimited inspiration and HD examples.</p>
      </div>
      <ProStatus><div className="mx-auto mt-9 grid max-w-4xl gap-5 md:grid-cols-2">
        {[
          { plan: "PRO_MONTHLY" as const, price: "₹99", period: "per month", note: "Flexible, cancel any time", badge: "" },
          { plan: "PRO_YEARLY" as const, price: "₹499", period: "per year", note: "Save 58% compared to monthly", badge: "BEST VALUE" },
        ].map((item) => (
          <div key={item.plan} className={`relative rounded-2xl border bg-white p-6 shadow-card ${item.badge ? "border-premium ring-1 ring-premium" : "border-border"}`}>
            {item.badge && <span className="absolute -top-3 right-5 rounded-full bg-premium px-3 py-1 text-[10px] font-bold tracking-wide text-white">{item.badge}</span>}
            <p className="text-sm font-semibold text-stone-700">{item.plan === "PRO_MONTHLY" ? "Monthly" : "Yearly"} plan</p>
            <div className="mt-2 flex items-baseline gap-2"><span className="font-heading text-4xl font-bold">{item.price}</span><span className="text-sm text-muted">{item.period}</span></div>
            <p className="mt-1 text-xs text-muted">{item.note}</p>
            <ul className="mt-5 grid gap-3 border-t border-border py-5">
              {benefits.map((benefit) => <li key={benefit} className="flex items-center gap-2 text-sm"><Check size={16} className="shrink-0 text-green-600" />{benefit}</li>)}
            </ul>
            <div className="grid gap-2"><CheckoutButton plan={item.plan} /><CheckoutButton plan={item.plan} provider="STRIPE" /></div>
          </div>
        ))}
      </div></ProStatus>
      {searchParams.prompt && <p className="mt-6 text-center text-sm text-muted">You’ll be able to return to your selected prompt after upgrading.</p>}
      <p className="mt-7 text-center text-xs text-muted">Secure checkout · UPI, cards & more with Razorpay · <Link href="/" className="underline hover:text-primary">Maybe later</Link></p>
    </section>
  );
}
