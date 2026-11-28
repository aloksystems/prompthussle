import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-auth";
import { databaseUnavailable } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;
  const since = new Date(Date.now() - 7 * 86400000);
  const [topPrompts, topFestivals, totalCopies, pendingPrompts] = await Promise.all([
    prisma.prompt.findMany({ where: { status: "APPROVED" }, orderBy: { copyCount: "desc" }, take: 10, select: { id: true, title: true, slug: true, copyCount: true, festival: { select: { name: true } } } }),
    prisma.festival.findMany({ orderBy: { prompts: { _count: "desc" } }, take: 10, select: { name: true, slug: true, _count: { select: { prompts: true } } } }),
    prisma.copy.count({ where: { copiedAt: { gte: since } } }),
    prisma.prompt.count({ where: { status: "PENDING" } }),
  ]);
  return NextResponse.json({ topPrompts, topFestivals, copiesLast7Days: totalCopies, pendingPrompts });
}
