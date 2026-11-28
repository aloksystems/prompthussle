import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { databaseUnavailable } from "@/lib/http";

export async function GET() {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const festivals = await prisma.festival.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { prompts: { where: { status: "APPROVED" } } } } },
  });
  return NextResponse.json({ festivals });
}
