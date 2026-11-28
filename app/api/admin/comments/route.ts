import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-auth";
import { databaseUnavailable } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const comments = await prisma.comment.findMany({
    orderBy: { createdAt: "desc" },
    take: 300,
    select: {
      id: true,
      body: true,
      createdAt: true,
      author: { select: { name: true, email: true } },
      prompt: { select: { id: true, title: true, slug: true } },
    },
  });
  return NextResponse.json({ comments });
}
