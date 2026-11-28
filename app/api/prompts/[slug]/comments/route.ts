import { NextResponse } from "next/server";
import { getOptionalUser } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { databaseUnavailable, errorResponse } from "@/lib/http";

type Props = { params: { slug: string } };

export async function GET(_request: Request, { params }: Props) {
  if (!process.env.DATABASE_URL) return NextResponse.json({ comments: [] });
  const comments = await prisma.comment.findMany({
    where: { prompt: { slug: params.slug } },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      body: true,
      createdAt: true,
      author: { select: { name: true, email: true } },
    },
  });
  return NextResponse.json({ comments });
}

export async function POST(request: Request, { params }: Props) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const auth = await getOptionalUser(request);
  if (auth.response) return auth.response;

  const json = await request.json().catch(() => null);
  const body = typeof json?.body === "string" ? json.body.trim() : "";
  if (!body || body.length > 500) {
    return errorResponse("Comment must be between 1 and 500 characters.", 400);
  }

  const prompt = await prisma.prompt.findUnique({
    where: { slug: params.slug },
    select: { id: true },
  });
  if (!prompt) return errorResponse("Prompt not found.", 404);

  const comment = await prisma.comment.create({
    data: {
      promptId: prompt.id,
      authorId: auth.user?.id ?? null,
      body,
    },
    select: {
      id: true,
      body: true,
      createdAt: true,
      author: { select: { name: true, email: true } },
    },
  });

  return NextResponse.json({ comment }, { status: 201 });
}
