import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { databaseUnavailable, stripPromptText } from "@/lib/http";

export async function GET(request: Request) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;
  const copies = await prisma.copy.findMany({
    where: { userId: auth.user.id },
    orderBy: { copiedAt: "desc" },
    take: 50,
    include: { prompt: { include: { festival: true } } },
  });
  const safeCopies = copies.map(({ prompt, ...copy }) => {
    if (prompt.isPremium && !auth.user.isPro) {
      return { ...copy, prompt: { ...stripPromptText(prompt), teaser: "Unlock this exclusive prompt with Pro." } };
    }
    return { ...copy, prompt };
  });
  return NextResponse.json({ copies: safeCopies });
}
