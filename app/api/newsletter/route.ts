import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/http";
import { newsletterSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  if (!json) return errorResponse("Invalid JSON body.", 400);

  const parsed = newsletterSchema.safeParse(json);
  if (!parsed.success) {
    return errorResponse(parsed.error.issues[0]?.message ?? "Invalid email address.", 400);
  }

  const email = parsed.data.email;

  // Record the lead when a database is configured. This is non-fatal so the
  // newsletter still works in demo-mode deployments.
  if (process.env.DATABASE_URL) {
    await prisma.lead.upsert({
      where: { email },
      update: {},
      create: { email },
    }).catch(() => null);
  }

  // Send a welcome email if Resend is configured (optional, non-fatal).
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (apiKey && from) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [email],
        subject: "Welcome to PromptHussle ✨",
        text: "Thanks for subscribing! You'll be the first to hear about new festival prompts and collections.",
      }),
    }).catch(() => null);
    if (res && !res.ok) return errorResponse("Could not send confirmation email.", 502);
  }

  return NextResponse.json({ ok: true });
}
