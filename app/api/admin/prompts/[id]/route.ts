import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-auth";
import { databaseUnavailable, errorResponse } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { promptUpdateSchema } from "@/lib/validation";

const promptInclude = {
  festival: { select: { name: true, slug: true } },
  tags: true,
  author: { select: { id: true, name: true, email: true } },
} as const;

type Props = { params: { id: string } };

export async function PATCH(request: Request, { params }: Props) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const existing = await prisma.prompt.findUnique({ where: { id: params.id }, select: { id: true } });
  if (!existing) return errorResponse("Prompt not found.", 404);

  const json = await request.json().catch(() => null);
  if (!json) return errorResponse("Invalid JSON body.", 400);

  const parsed = promptUpdateSchema.safeParse(json);
  if (!parsed.success) {
    return errorResponse(parsed.error.issues[0]?.message ?? "Validation failed.", 400);
  }
  const v = parsed.data;

  const data: Record<string, unknown> = {};

  if (v.title !== undefined) data.title = v.title;
  if (v.promptText !== undefined) data.promptText = v.promptText;
  if (v.negativePrompt !== undefined) data.negativePrompt = v.negativePrompt ?? null;
  if (v.exampleImageUrl !== undefined) data.exampleImageUrl = v.exampleImageUrl.trim() || "/images/diwali/hero.webp";
  if (v.aspectRatio !== undefined) data.aspectRatio = v.aspectRatio;
  if (v.subjectType !== undefined) data.subjectType = v.subjectType as never;
  if (v.style !== undefined) data.style = v.style as never;
  if (v.worksBestWith !== undefined) data.worksBestWith = v.worksBestWith;
  if (v.isFeatured !== undefined) data.isFeatured = v.isFeatured;
  if (v.status !== undefined) data.status = v.status as never;

  if (v.festivalId !== undefined) {
    const festival = await prisma.festival.findUnique({ where: { id: v.festivalId }, select: { id: true } });
    if (!festival) return errorResponse("Invalid festival.", 400);
    data.festivalId = festival.id;
  }

  if (v.slug !== undefined && v.slug.trim()) {
    const slug = v.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    let candidate = slug;
    let counter = 2;
    while (true) {
      const clash = await prisma.prompt.findUnique({ where: { slug: candidate }, select: { id: true } });
      if (!clash || clash.id === params.id) break;
      candidate = `${slug}-${counter++}`;
    }
    data.slug = candidate;
  }

  if (v.tags !== undefined) {
    await prisma.promptTag.deleteMany({ where: { promptId: params.id } });
    if (v.tags.length) data.tags = { create: v.tags.map((tag) => ({ tag })) };
  }

  const updated = await prisma.prompt.update({
    where: { id: params.id },
    data,
    include: promptInclude,
  });
  return NextResponse.json({ prompt: updated });
}

export async function DELETE(request: Request, { params }: Props) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const existing = await prisma.prompt.findUnique({ where: { id: params.id }, select: { id: true } });
  if (!existing) return errorResponse("Prompt not found.", 404);

  await prisma.prompt.delete({ where: { id: params.id } });
  return new NextResponse(null, { status: 204 });
}
