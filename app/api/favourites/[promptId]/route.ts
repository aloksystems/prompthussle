import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { databaseUnavailable } from "@/lib/http";

type Props = { params: { promptId: string } };

export async function POST(request: Request, { params }: Props) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  if (!z.string().uuid().safeParse(params.promptId).success) return NextResponse.json({ error: "Invalid prompt ID." }, { status: 400 });
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;
  const prompt = await prisma.prompt.findFirst({ where: { id: params.promptId, status: "APPROVED" }, select: { id: true } });
  if (!prompt) return NextResponse.json({ error: "Prompt not found." }, { status: 404 });
  const favourite = await prisma.favourite.upsert({
    where: { userId_promptId: { userId: auth.user.id, promptId: prompt.id } },
    update: {},
    create: { userId: auth.user.id, promptId: prompt.id },
  });
  return NextResponse.json({ favourite }, { status: 201 });
}

export async function DELETE(request: Request, { params }: Props) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  if (!z.string().uuid().safeParse(params.promptId).success) return NextResponse.json({ error: "Invalid prompt ID." }, { status: 400 });
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;
  await prisma.favourite.deleteMany({ where: { userId: auth.user.id, promptId: params.promptId } });
  return NextResponse.json({ removed: true });
}
