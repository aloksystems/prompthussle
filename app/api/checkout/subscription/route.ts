import { z } from "zod";
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { databaseUnavailable } from "@/lib/http";

const checkoutSchema = z.object({
  plan: z.enum(["PRO_MONTHLY", "PRO_YEARLY"]),
  provider: z.enum(["RAZORPAY", "STRIPE"]).default("RAZORPAY"),
});

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;
  const parsed = checkoutSchema.safeParse(await request.json().catch(() => undefined));
  if (!parsed.success) return NextResponse.json({ error: "Choose a valid subscription plan and payment provider." }, { status: 400 });
  const { plan, provider } = parsed.data;
  const amount = plan === "PRO_MONTHLY" ? 99 : 499;
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin;

  if (provider === "RAZORPAY") {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    const planId = process.env[plan === "PRO_MONTHLY" ? "RAZORPAY_MONTHLY_PLAN_ID" : "RAZORPAY_YEARLY_PLAN_ID"];
    if (!keyId || !keySecret || !planId) return NextResponse.json({ error: "Razorpay subscription credentials and plan IDs are not configured." }, { status: 503 });
    const response = await fetch("https://api.razorpay.com/v1/subscriptions", {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        plan_id: planId,
        total_count: plan === "PRO_MONTHLY" ? 12 : 1,
        quantity: 1,
        customer_notify: 1,
        notes: { user_id: auth.user.id, plan },
      }),
    });
    const result = await response.json() as { id?: string; short_url?: string; error?: { description?: string } };
    if (!response.ok || !result.id || !result.short_url) {
      return NextResponse.json({ error: result.error?.description ?? "Razorpay could not create a subscription." }, { status: 502 });
    }
    const expiresAt = new Date();
    await prisma.subscription.create({
      data: {
        userId: auth.user.id,
        plan,
        amount,
        provider,
        paymentId: result.id,
        status: "EXPIRED",
        expiresAt,
      },
    });
    return NextResponse.json({ provider, subscriptionId: result.id, checkoutUrl: result.short_url });
  }

  if (!process.env.STRIPE_SECRET_KEY) return NextResponse.json({ error: "Stripe is not configured." }, { status: 503 });
  const priceInMinorUnits = amount * 100;
  const form = new URLSearchParams({
    mode: "payment",
    success_url: `${baseUrl}/upgrade?success=1`,
    cancel_url: `${baseUrl}/upgrade?cancelled=1`,
    client_reference_id: auth.user.id,
    "line_items[0][price_data][currency]": "inr",
    "line_items[0][price_data][unit_amount]": String(priceInMinorUnits),
    "line_items[0][price_data][product_data][name]": plan === "PRO_MONTHLY" ? "PromptHussle Pro — 1 month" : "PromptHussle Pro — 1 year",
    "line_items[0][quantity]": "1",
    "metadata[plan]": plan,
  });
  const stripeResponse = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: form,
  });
  const stripeResult = await stripeResponse.json() as { id?: string; url?: string; error?: { message?: string } };
  if (!stripeResponse.ok || !stripeResult.url) {
    return NextResponse.json({ error: stripeResult.error?.message ?? "Stripe could not create a checkout session." }, { status: 502 });
  }
  return NextResponse.json({ provider, checkoutUrl: stripeResult.url });
}
