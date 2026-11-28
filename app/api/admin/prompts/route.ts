import { PromptStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-auth";
import { databaseUnavailable } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;
  const url = new URL(request.url);
  const requestedStatus = url.searchParams.get("status") ?? "PENDING";
  if (!Object.values(PromptStatus).includes(requestedStatus as PromptStatus)) {
    return NextResponse.json({ error: "Invalid prompt status." }, { status: 400 });
  }
  const prompts = await prisma.prompt.findMany({
    where: { status: requestedStatus as PromptStatus },
    orderBy: { createdAt: "asc" },
    include: { festival: true, tags: true, author: { select: { id: true, name: true, email: true } } },
  });
  return NextResponse.json({ prompts });
}
