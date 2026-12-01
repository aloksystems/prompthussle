import { PromptStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-auth";
import { databaseUnavailable, errorResponse } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { promptAdminSchema } from "@/lib/validation";

function slugify(input: string): string {
  return input.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const promptInclude = {
  festival: { select: { name: true, slug: true } },
  tags: true,
  author: { select: { id: true, name: true, email: true } },
} as const;

export async function GET(request: Request) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const url = new URL(request.url);
  const status = url.searchParams.get("status") ?? "PENDING";
  if (status !== "ALL" && !Object.values(PromptStatus).includes(status as PromptStatus)) {
    return errorResponse("Invalid prompt status.", 400);
  }

  const prompts = await prisma.prompt.findMany({
    where: status === "ALL" ? {} : { status: status as PromptStatus },
    orderBy: { createdAt: "desc" },
    take: 300,
    include: promptInclude,
  });
  return NextResponse.json({ prompts });
}

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const json = await request.json().catch(() => null);
  if (!json) return errorResponse("Invalid JSON body.", 400);

  const parsed = promptAdminSchema.safeParse(json);
  if (!parsed.success) {
    return errorResponse(parsed.error.issues[0]?.message ?? "Validation failed.", 400);
  }
  const v = parsed.data;

  const festival = await prisma.festival.findUnique({ where: { id: v.festivalId }, select: { id: true } });
  if (!festival) return errorResponse("A valid festival is required.", 400);

  const baseSlug = slugify(v.slug?.trim() || v.title);
  let slug = baseSlug;
  let counter = 2;
  while (await prisma.prompt.findUnique({ where: { slug }, select: { id: true } })) {
    slug = `${baseSlug}-${counter++}`;
  }

  const defaultImage = "/images/diwali/hero.webp";
  const created = await prisma.prompt.create({
    data: {
      festivalId: v.festivalId,
      title: v.title,
      slug,
      promptText: v.promptText,
      negativePrompt: v.negativePrompt ?? null,
      exampleImageUrl: v.exampleImageUrl?.trim() || defaultImage,
      aspectRatio: v.aspectRatio,
      subjectType: v.subjectType,
      style: v.style,
      worksBestWith: v.worksBestWith,
      isPremium: false,
      isFeatured: v.isFeatured,
      status: v.status,
      authorId: auth.user.id,
      tags: v.tags.length ? { create: v.tags.map((tag) => ({ tag })) } : undefined,
    },
    include: promptInclude,
  });
  return NextResponse.json({ prompt: created }, { status: 201 });
}
