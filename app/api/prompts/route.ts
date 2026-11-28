import { PromptStyle, SubjectType } from "@prisma/client";
import { NextResponse } from "next/server";
import { getOptionalUser } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { databaseUnavailable, parsePage, promptSelect } from "@/lib/http";

export async function GET(request: Request) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const url = new URL(request.url);
  const params = url.searchParams;
  const page = parsePage(params.get("page"));
  const take = 24;
  const subject = params.get("subject");
  const style = params.get("style");
  if (subject && !Object.values(SubjectType).includes(subject as SubjectType)) {
    return NextResponse.json({ error: "Invalid subject filter." }, { status: 400 });
  }
  if (style && !Object.values(PromptStyle).includes(style as PromptStyle)) {
    return NextResponse.json({ error: "Invalid style filter." }, { status: 400 });
  }
  const auth = await getOptionalUser(request);
  if (auth.response) return auth.response;
  const where = {
    status: "APPROVED" as const,
    ...(params.get("festival") ? { festival: { slug: params.get("festival")! } } : {}),
    ...(subject ? { subjectType: subject as SubjectType } : {}),
    ...(style ? { style: style as PromptStyle } : {}),
    ...(params.get("tool") ? { worksBestWith: { has: params.get("tool")! } } : {}),
    ...(params.get("q") ? {
      OR: [
        { title: { contains: params.get("q")!, mode: "insensitive" as const } },
        { promptText: { contains: params.get("q")!, mode: "insensitive" as const } },
        { tags: { some: { tag: { contains: params.get("q")!, mode: "insensitive" as const } } } },
      ],
    } : {}),
  };
  const orderBy = params.get("sort") === "trending" ? { copyCount: "desc" as const } : { createdAt: "desc" as const };
  const [prompts, total] = await Promise.all([
    prisma.prompt.findMany({ where, orderBy, skip: (page - 1) * take, take, select: promptSelect(true) }),
    prisma.prompt.count({ where }),
  ]);
  const safePrompts = prompts.map((prompt) => {
    const { promptText, ...data } = prompt;
    return { ...data, ...(prompt.isPremium && !auth.user?.isPro ? {} : { promptText }) };
  });
  return NextResponse.json({ prompts: safePrompts, pagination: { page, take, total, pages: Math.ceil(total / take) } });
}
