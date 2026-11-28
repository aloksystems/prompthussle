import { createHmac, timingSafeEqual } from "crypto";
import { z } from "zod";
import { NextResponse } from "next/server";
import { databaseUnavailable } from "@/lib/http";
import { prisma } from "@/lib/prisma";

const eventSchema = z.object({
  type: z.string(),
  data: z.object({
    object: z.object({
      id: z.string(),
      client_reference_id: z.string().optional().nullable(),
      amount_total: z.number().optional().nullable(),
      metadata: z.object({ plan: z.enum(["PRO_MONTHLY", "PRO_YEARLY"]).optional() }).optional(),
    }),
  }),
});

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Stripe webhook verification is not configured." }, { status: 503 });
  const rawBody = await request.text();
  const signatureHeader = request.headers.get("stripe-signature");
  if (!signatureHeader) return NextResponse.json({ error: "Missing Stripe signature." }, { status: 400 });
  const parts = signatureHeader.split(",").map((part) => part.split("="));
  const timestamp = parts.find(([key]) => key === "t")?.[1];
  const signatures = parts.filter(([key]) => key === "v1").map(([, value]) => value);
  if (!timestamp || signatures.length === 0 || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) {
    return NextResponse.json({ error: "Invalid or expired Stripe signature." }, { status: 400 });
  }
  const expected = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest();
  const valid = signatures.some((signature) => {
    const actual = Buffer.from(signature, "hex");
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  });
  if (!valid) return NextResponse.json({ error: "Invalid Stripe signature." }, { status: 400 });

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 });
  }
  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 });
  const event = parsed.data;
  if (event.type === "checkout.session.completed") {
    const checkout = event.data.object;
    const userId = checkout.client_reference_id;
    const plan = checkout.metadata?.plan;
    if (!userId || !plan) return NextResponse.json({ error: "Checkout session is missing user or plan metadata." }, { status: 400 });
    const expiresAt = new Date(Date.now() + (plan === "PRO_MONTHLY" ? 30 : 365) * 86400000);
    await prisma.$transaction([
      prisma.subscription.upsert({
        where: { paymentId: checkout.id },
        update: { status: "ACTIVE", startedAt: new Date(), expiresAt },
        create: {
          userId,
          plan,
          amount: plan === "PRO_MONTHLY" ? 99 : 499,
          provider: "STRIPE",
          paymentId: checkout.id,
          status: "ACTIVE",
          expiresAt,
        },
      }),
      prisma.user.update({ where: { id: userId }, data: { isPro: true, proExpiresAt: expiresAt } }),
    ]);
  }
  return NextResponse.json({ received: true });
}
