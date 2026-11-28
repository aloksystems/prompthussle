import { NextResponse } from "next/server";

export function errorResponse(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function databaseUnavailable() {
  return errorResponse("Database is not configured. Set DATABASE_URL and run the Prisma migrations.", 503);
}

export function parsePage(value: string | null) {
  const parsed = Number(value ?? "1");
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

export function promptSelect(isPro: boolean) {
  return {
    id: true,
    title: true,
    slug: true,
    promptText: isPro ? true : undefined,
    negativePrompt: true,
    exampleImageUrl: true,
    aspectRatio: true,
    subjectType: true,
    style: true,
    worksBestWith: true,
    isPremium: true,
    isFeatured: true,
    copyCount: true,
    viewCount: true,
    createdAt: true,
    tags: { select: { tag: true } },
    festival: { select: { name: true, slug: true } },
  } as const;
}

export function stripPromptText<T extends { promptText: string }>(prompt: T): Omit<T, "promptText"> {
  const safe = { ...prompt };
  if (!Reflect.deleteProperty(safe, "promptText")) throw new Error("Unable to remove gated prompt text.");
  return safe;
}
