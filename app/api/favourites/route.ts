import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { databaseUnavailable, stripPromptText } from "@/lib/http";

export async function GET(request: Request) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;
  const favourites = await prisma.favourite.findMany({
    where: { userId: auth.user.id, prompt: { status: "APPROVED" } },
    orderBy: { createdAt: "desc" },
    include: { prompt: { include: { festival: true, tags: true } } },
  });
  const safeFavourites = favourites.map(({ prompt, ...favourite }) => {
    if (prompt.isPremium && !auth.user.isPro) {
      return { ...favourite, prompt: { ...stripPromptText(prompt), teaser: "Unlock this exclusive prompt with Pro." } };
    }
    return { ...favourite, prompt };
  });
  return NextResponse.json({ favourites: safeFavourites });
}
