import { NextResponse } from "next/server";
import { getOptionalUser } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { databaseUnavailable, promptSelect } from "@/lib/http";

export async function GET(request: Request) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const auth = await getOptionalUser(request);
  if (auth.response) return auth.response;
  const prompts = await prisma.prompt.findMany({ where: { status: "APPROVED", isFeatured: true }, orderBy: { createdAt: "desc" }, take: 12, select: promptSelect(true) });
  return NextResponse.json({ prompts: prompts.map((prompt) => {
    const { promptText, ...data } = prompt;
    return { ...data, ...(!prompt.isPremium || auth.user?.isPro ? { promptText } : {}) };
  }) });
}
