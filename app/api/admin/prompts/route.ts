import { PromptStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-auth";
import { databaseUnavailable, errorResponse } from "@/lib/http";
import { prisma } from "@/lib/prisma";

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

  const title = typeof json.title === "string" ? json.title.trim() : "";
  const promptText = typeof json.promptText === "string" ? json.promptText.trim() : "";
  if (!title || !promptText) return errorResponse("Title and prompt text are required.", 400);

  const festivalId = typeof json.festivalId === "string" ? json.festivalId : "";
  const festival = await prisma.festival.findUnique({ where: { id: festivalId }, select: { id: true } });
  if (!festival) return errorResponse("A valid festival is required.", 400);

  const baseSlug = slugify(typeof json.slug === "string" && json.slug.trim() ? json.slug : title);
  let slug = baseSlug;
  let counter = 2;
  while (await prisma.prompt.findUnique({ where: { slug }, select: { id: true } })) {
    slug = `${baseSlug}-${counter++}`;
  }

  const defaultImage = "/images/diwali/hero.webp";
  const created = await prisma.prompt.create({
    data: {
      festivalId,
      title,
      slug,
      promptText,
      negativePrompt: typeof json.negativePrompt === "string" ? json.negativePrompt.trim() : null,
      exampleImageUrl: typeof json.exampleImageUrl === "string" && json.exampleImageUrl.trim() ? json.exampleImageUrl.trim() : defaultImage,
      aspectRatio: typeof json.aspectRatio === "string" && json.aspectRatio ? json.aspectRatio : "4:5",
      subjectType: json.subjectType ?? "GENERAL",
      style: json.style ?? "CINEMATIC",
      worksBestWith: Array.isArray(json.worksBestWith) ? json.worksBestWith.filter((x: unknown): x is string => typeof x === "string") : [],
      isPremium: false,
      isFeatured: json.isFeatured === true,
      status: json.status === "DRAFT" || json.status === "PENDING" ? json.status : "APPROVED",
      authorId: auth.user.id,
      tags: Array.isArray(json.tags)
        ? { create: json.tags.filter((x: unknown): x is string => typeof x === "string").map((tag: string) => ({ tag })) }
        : undefined,
    },
    include: promptInclude,
  });
  return NextResponse.json({ prompt: created }, { status: 201 });
}
