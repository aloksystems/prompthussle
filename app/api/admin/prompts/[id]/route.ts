import { PromptStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-auth";
import { databaseUnavailable, errorResponse } from "@/lib/http";
import { prisma } from "@/lib/prisma";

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

  const data: Record<string, unknown> = {};

  if (typeof json.title === "string" && json.title.trim()) data.title = json.title.trim();
  if (typeof json.promptText === "string") data.promptText = json.promptText.trim();
  if (typeof json.negativePrompt === "string") data.negativePrompt = json.negativePrompt.trim();
  if (typeof json.exampleImageUrl === "string" && json.exampleImageUrl.trim()) data.exampleImageUrl = json.exampleImageUrl.trim();
  if (typeof json.aspectRatio === "string" && json.aspectRatio) data.aspectRatio = json.aspectRatio;
  if (json.subjectType && typeof json.subjectType === "string") data.subjectType = json.subjectType as never;
  if (json.style && typeof json.style === "string") data.style = json.style as never;
  if (Array.isArray(json.worksBestWith)) data.worksBestWith = json.worksBestWith.filter((x: unknown): x is string => typeof x === "string");
  if (typeof json.isFeatured === "boolean") data.isFeatured = json.isFeatured;
  if (json.status && typeof json.status === "string" && Object.values(PromptStatus).includes(json.status as PromptStatus)) {
    data.status = json.status as never;
  }

  if (typeof json.festivalId === "string" && json.festivalId) {
    const festival = await prisma.festival.findUnique({ where: { id: json.festivalId }, select: { id: true } });
    if (!festival) return errorResponse("Invalid festival.", 400);
    data.festivalId = festival.id;
  }

  if (typeof json.slug === "string" && json.slug.trim()) {
    const slug = json.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    let candidate = slug;
    let counter = 2;
    while (true) {
      const clash = await prisma.prompt.findUnique({ where: { slug: candidate }, select: { id: true } });
      if (!clash || clash.id === params.id) break;
      candidate = `${slug}-${counter++}`;
    }
    data.slug = candidate;
  }

  if (Array.isArray(json.tags)) {
    await prisma.promptTag.deleteMany({ where: { promptId: params.id } });
    const cleanTags = json.tags.filter((x: unknown): x is string => typeof x === "string");
    if (cleanTags.length) data.tags = { create: cleanTags.map((tag: string) => ({ tag })) };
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
