import { PromptStyle, SubjectType } from "@prisma/client";
import { z } from "zod";
import { NextResponse } from "next/server";
import { FACE_LOCK } from "@/lib/catalog";
import { requireUser } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { databaseUnavailable } from "@/lib/http";

const submissionSchema = z.object({
  title: z.string().trim().min(3).max(120),
  festivalId: z.string().uuid(),
  subjectType: z.nativeEnum(SubjectType),
  style: z.nativeEnum(PromptStyle),
  promptText: z.string().min(200).max(10000).refine((value) => value.startsWith(FACE_LOCK), "Prompt must begin with the exact face-lock wording."),
  negativePrompt: z.string().min(1).max(2000),
  exampleImageUrl: z.string().url().refine((value) => {
    try {
      const hostname = new URL(value).hostname;
      return hostname === "images.unsplash.com" || hostname === "res.cloudinary.com";
    } catch {
      return false;
    }
  }, "Example image must be hosted on Unsplash or Cloudinary."),
  aspectRatio: z.enum(["9:16", "4:5", "1:1"]).default("4:5"),
});

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;
  const parsed = submissionSchema.safeParse(await request.json().catch(() => undefined));
  if (!parsed.success) return NextResponse.json({ error: "Invalid submission.", details: parsed.error.flatten() }, { status: 400 });
  const festival = await prisma.festival.findUnique({ where: { id: parsed.data.festivalId }, select: { id: true, slug: true } });
  if (!festival) return NextResponse.json({ error: "Festival not found." }, { status: 404 });
  const slugBase = `${festival.slug}-${parsed.data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
  const prompt = await prisma.prompt.create({
    data: {
      ...parsed.data,
      slug: `${slugBase}-${crypto.randomUUID().slice(0, 8)}`,
      festivalId: festival.id,
      authorId: auth.user.id,
      worksBestWith: ["ChatGPT", "Gemini", "Midjourney"],
      status: "PENDING",
    },
    select: { id: true, slug: true, status: true },
  });
  return NextResponse.json({ prompt }, { status: 201 });
}
