import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/api-auth";
import { databaseUnavailable } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request, { params }: { params: { id: string } }) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  if (!z.string().uuid().safeParse(params.id).success) return NextResponse.json({ error: "Invalid prompt ID." }, { status: 400 });
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;
  const prompt = await prisma.prompt.update({ where: { id: params.id }, data: { status: "APPROVED" }, select: { id: true, slug: true, status: true } });
  console.info("admin.prompt.approved", { adminId: auth.user.id, promptId: prompt.id });
  return NextResponse.json({ prompt });
}
