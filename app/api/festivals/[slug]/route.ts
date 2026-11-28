import { NextResponse } from "next/server";
import { getOptionalUser } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { databaseUnavailable, parsePage } from "@/lib/http";
import { promptSelect } from "@/lib/http";

export async function GET(request: Request, { params }: { params: { slug: string } }) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const url = new URL(request.url);
  const auth = await getOptionalUser(request);
  if (auth.response) return auth.response;
  const page = parsePage(url.searchParams.get("page"));
  const take = 24;
  const festival = await prisma.festival.findUnique({
    where: { slug: params.slug },
    include: {
      prompts: {
        where: { status: "APPROVED" },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * take,
        take,
        select: promptSelect(true),
      },
      _count: { select: { prompts: { where: { status: "APPROVED" } } } },
    },
  });
  if (!festival) return NextResponse.json({ error: "Festival not found." }, { status: 404 });
  const prompts = festival.prompts.map((prompt) => {
    const { promptText, ...data } = prompt;
    return { ...data, ...(prompt.isPremium && !auth.user?.isPro ? {} : { promptText }) };
  });
  return NextResponse.json({ festival: { ...festival, prompts } });
}
