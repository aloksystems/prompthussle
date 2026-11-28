import { NextResponse } from "next/server";
import { getOptionalUser } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { databaseUnavailable, promptSelect } from "@/lib/http";

export async function GET(request: Request) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const auth = await getOptionalUser(request);
  if (auth.response) return auth.response;
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const counts = await prisma.copy.groupBy({
      by: ["promptId"],
      where: { copiedAt: { gte: since }, prompt: { status: "APPROVED" } },
      _count: { promptId: true },
      orderBy: { _count: { promptId: "desc" } },
      take: 12,
    });
  const ids = counts.map((item) => item.promptId);
  const prompts = await prisma.prompt.findMany({ where: { id: { in: ids } }, select: promptSelect(true) });
  const byId = new Map(prompts.map((prompt) => [prompt.id, prompt]));
  const results = counts.flatMap((item) => {
    const prompt = byId.get(item.promptId);
    if (!prompt) return [];
    const { promptText, ...data } = prompt;
    return [{ ...data, copiesInLast7Days: item._count.promptId, ...(!prompt.isPremium || auth.user?.isPro ? { promptText } : {}) }];
  });
  return NextResponse.json({ prompts: results });
}
