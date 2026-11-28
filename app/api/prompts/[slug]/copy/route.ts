import { z } from "zod";
import { NextResponse } from "next/server";
import { getOptionalUser } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { databaseUnavailable } from "@/lib/http";
import { consumeAnonymousCopyLimit } from "@/lib/rate-limit";

const bodySchema = z.object({ device: z.string().max(100).optional() }).optional();

export async function POST(request: Request, { params }: { params: { slug: string } }) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  if (!z.string().uuid().safeParse(params.slug).success) return NextResponse.json({ error: "Invalid prompt ID." }, { status: 400 });
  const bodyResult = bodySchema.safeParse(await request.json().catch(() => undefined));
  if (!bodyResult.success) return NextResponse.json({ error: "Invalid copy request." }, { status: 400 });
  const auth = await getOptionalUser(request);
  if (auth.response) return auth.response;
  const prompt = await prisma.prompt.findFirst({
    where: { id: params.slug, status: "APPROVED" },
    select: { id: true, isPremium: true },
  });
  if (!prompt) return NextResponse.json({ error: "Prompt not found." }, { status: 404 });
  if (prompt.isPremium && !auth.user?.isPro) return NextResponse.json({ error: "A Pro subscription is required to copy this prompt." }, { status: 403 });

  if (!auth.user) {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
    const rate = await consumeAnonymousCopyLimit(ip);
    if (!rate.configured) return NextResponse.json({ error: "Anonymous copy rate limiting is not configured." }, { status: 503 });
    if (!rate.allowed) return NextResponse.json({ error: "Daily copy limit reached — sign in for more." }, { status: 429 });
  }

  const [, updated] = await prisma.$transaction([
    prisma.copy.create({
      data: { promptId: prompt.id, userId: auth.user?.id ?? null, device: bodyResult.data?.device },
    }),
    prisma.prompt.update({ where: { id: prompt.id }, data: { copyCount: { increment: 1 } }, select: { copyCount: true } }),
  ]);
  return NextResponse.json({ copied: true, copyCount: updated.copyCount });
}
