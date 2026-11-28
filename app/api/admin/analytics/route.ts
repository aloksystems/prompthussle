import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-auth";
import { databaseUnavailable } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;
  const since = new Date(Date.now() - 7 * 86400000);
  const [topPrompts, topFestivals, copiesLast7Days, totalPrompts, approvedPrompts, pendingPrompts, copiesTotal, viewsTotal, latestPending] = await Promise.all([
    prisma.prompt.findMany({ where: { status: "APPROVED" }, orderBy: { copyCount: "desc" }, take: 8, select: { id: true, title: true, slug: true, copyCount: true, festival: { select: { name: true } } } }),
    prisma.festival.findMany({ orderBy: { prompts: { _count: "desc" } }, take: 8, select: { name: true, slug: true, _count: { select: { prompts: true } } } }),
    prisma.copy.count({ where: { copiedAt: { gte: since } } }),
    prisma.prompt.count(),
    prisma.prompt.count({ where: { status: "APPROVED" } }),
    prisma.prompt.count({ where: { status: "PENDING" } }),
    prisma.copy.count(),
    prisma.prompt.aggregate({ _sum: { viewCount: true } }),
    prisma.prompt.findMany({ where: { status: "PENDING" }, orderBy: { createdAt: "desc" }, take: 5, select: { id: true, title: true, slug: true, createdAt: true, author: { select: { name: true, email: true } } } }),
  ]);
  return NextResponse.json({ topPrompts, topFestivals, copiesLast7Days, totalPrompts, approvedPrompts, pendingPrompts, copiesTotal, viewsTotal: viewsTotal._sum.viewCount ?? 0, latestPending });
}
