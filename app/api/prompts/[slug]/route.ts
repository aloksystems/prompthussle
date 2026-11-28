import { NextResponse } from "next/server";
import { getOptionalUser } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { databaseUnavailable, promptSelect } from "@/lib/http";

export async function GET(request: Request, { params }: { params: { slug: string } }) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const prompt = await prisma.prompt.findFirst({
    where: { slug: params.slug, status: "APPROVED" },
    select: promptSelect(true),
  });
  if (!prompt) return NextResponse.json({ error: "Prompt not found." }, { status: 404 });
  const auth = await getOptionalUser(request);
  if (auth.response) return auth.response;
  const { promptText, ...data } = prompt;
  return NextResponse.json({
    prompt: {
      ...data,
      ...(!prompt.isPremium || auth.user?.isPro ? { promptText } : { teaser: "Unlock this exclusive prompt with Pro." }),
    },
  });
}
