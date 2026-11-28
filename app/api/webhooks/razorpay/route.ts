import { createHmac, timingSafeEqual } from "crypto";
import { z } from "zod";
import { NextResponse } from "next/server";
import { databaseUnavailable } from "@/lib/http";
import { prisma } from "@/lib/prisma";

const payloadSchema = z.object({
  event: z.string(),
  payload: z.object({
    subscription: z.object({ entity: z.object({ id: z.string() }) }).optional(),
  }),
});

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Razorpay webhook verification is not configured." }, { status: 503 });
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");
  if (!signature) return NextResponse.json({ error: "Missing Razorpay signature." }, { status: 400 });
  const expected = createHmac("sha256", secret).update(rawBody).digest();
  let actual: Buffer;
  try {
    actual = Buffer.from(signature, "hex");
  } catch {
    return NextResponse.json({ error: "Invalid Razorpay signature." }, { status: 400 });
  }
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return NextResponse.json({ error: "Invalid Razorpay signature." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 });
  }
  const parsed = payloadSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 });
  if (["subscription.activated", "subscription.charged"].includes(parsed.data.event) && parsed.data.payload.subscription) {
    const paymentId = parsed.data.payload.subscription.entity.id;
    const subscription = await prisma.subscription.findUnique({ where: { paymentId } });
    if (subscription) {
      const durationDays = subscription.plan === "PRO_MONTHLY" ? 30 : 365;
      const expiresAt = new Date(Date.now() + durationDays * 86400000);
      await prisma.$transaction([
        prisma.subscription.update({ where: { id: subscription.id }, data: { status: "ACTIVE", startedAt: new Date(), expiresAt } }),
        prisma.user.update({ where: { id: subscription.userId }, data: { isPro: true, proExpiresAt: expiresAt } }),
      ]);
    }
  }
  return NextResponse.json({ received: true });
}
