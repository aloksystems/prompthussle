import { z } from "zod";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-auth";
import { databaseUnavailable } from "@/lib/http";
import { prisma } from "@/lib/prisma";

const featureSchema = z.object({ featured: z.boolean().default(true) });

export async function POST(request: Request, { params }: { params: { id: string } }) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  if (!z.string().uuid().safeParse(params.id).success) return NextResponse.json({ error: "Invalid prompt ID." }, { status: 400 });
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;
  const parsed = featureSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid feature request." }, { status: 400 });
  const prompt = await prisma.prompt.update({ where: { id: params.id }, data: { isFeatured: parsed.data.featured }, select: { id: true, slug: true, isFeatured: true } });
  console.info("admin.prompt.featured", { adminId: auth.user.id, promptId: prompt.id, featured: prompt.isFeatured });
  return NextResponse.json({ prompt });
}
