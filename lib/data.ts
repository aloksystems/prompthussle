import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { DemoPrompt, demoPrompts, festivals, getDemoPrompt } from "@/lib/catalog";

type DbPrompt = Prisma.PromptGetPayload<{ include: { festival: true; tags: true; author: true } }>;

export type ListOptions = {
  festivalSlug?: string;
  subject?: string;
  style?: string;
  tool?: string;
  query?: string;
  sort?: string;
  page?: number;
  take?: number;
};

export function toDemoPrompt(prompt: DbPrompt): DemoPrompt {
  const knownFestival = festivals.find((item) => item.slug === prompt.festival.slug);
  return {
    id: prompt.id,
    slug: prompt.slug,
    title: prompt.title,
    promptText: prompt.promptText,
    negativePrompt: prompt.negativePrompt ?? "",
    exampleImageUrl: prompt.exampleImageUrl,
    aspectRatio: prompt.aspectRatio,
    subjectType: prompt.subjectType,
    style: prompt.style,
    worksBestWith: prompt.worksBestWith,
    isPremium: prompt.isPremium,
    isFeatured: prompt.isFeatured,
    status: prompt.status,
    copyCount: prompt.copyCount,
    viewCount: prompt.viewCount,
    tags: prompt.tags.map((item) => item.tag),
    author: prompt.author ? { name: prompt.author.name, email: prompt.author.email } : null,
    festival: knownFestival ?? {
      name: prompt.festival.name,
      slug: prompt.festival.slug,
      description: prompt.festival.description,
      heroImageUrl: prompt.festival.heroImageUrl,
      gradient: "linear-gradient(135deg,#B23A2E 0%,#D98E2B 100%)",
      emoji: "✨",
      sortOrder: prompt.festival.sortOrder,
    },
    createdAt: prompt.createdAt.toISOString(),
  };
}

/* ------------------------------------------------------------------ */
/* Demo (no-DB) helpers                                               */
/* ------------------------------------------------------------------ */
function filterDemoRows(options: ListOptions): DemoPrompt[] {
  let rows = demoPrompts.filter((prompt) => prompt.status === "APPROVED");
  if (options.festivalSlug) rows = rows.filter((prompt) => prompt.festival.slug === options.festivalSlug);
  if (options.subject) rows = rows.filter((prompt) => prompt.subjectType === options.subject);
  if (options.style) rows = rows.filter((prompt) => prompt.style === options.style);
  if (options.tool) rows = rows.filter((prompt) => prompt.worksBestWith.some((item) => item.toLowerCase() === options.tool?.toLowerCase()));
  if (options.query) {
    const query = options.query.toLowerCase();
    rows = rows.filter((prompt) =>
      [prompt.title, prompt.promptText, prompt.festival.name, ...prompt.tags].some((value) => value.toLowerCase().includes(query)),
    );
  }
  if (options.sort === "trending") rows = [...rows].sort((a, b) => b.copyCount - a.copyCount);
  else rows = [...rows].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return rows;
}

function buildPrismaWhere(options: ListOptions): Prisma.PromptWhereInput {
  const where: Prisma.PromptWhereInput = { status: "APPROVED" };
  if (options.festivalSlug) where.festival = { slug: options.festivalSlug };
  if (options.subject) where.subjectType = options.subject as Prisma.EnumSubjectTypeFilter["equals"];
  if (options.style) where.style = options.style as Prisma.EnumPromptStyleFilter["equals"];
  if (options.tool) where.worksBestWith = { has: options.tool };
  if (options.query) {
    where.OR = [
      { title: { contains: options.query, mode: "insensitive" } },
      { promptText: { contains: options.query, mode: "insensitive" } },
      { tags: { some: { tag: { contains: options.query, mode: "insensitive" } } } },
    ];
  }
  return where;
}

/* ------------------------------------------------------------------ */
/* Public queries                                                     */
/* ------------------------------------------------------------------ */
export async function getPromptData(slug: string): Promise<DemoPrompt | undefined> {
  if (!process.env.DATABASE_URL) return getDemoPrompt(slug);
  const prompt = await prisma.prompt.findUnique({
    where: { slug },
    include: { festival: true, tags: true, author: true },
  });
  return prompt ? toDemoPrompt(prompt) : undefined;
}

export async function listPromptData(options: ListOptions = {}): Promise<DemoPrompt[]> {
  const page = options.page ?? 1;
  const take = options.take ?? 24;
  if (!process.env.DATABASE_URL) {
    const rows = filterDemoRows(options);
    return rows.slice((page - 1) * take, page * take);
  }

  const rows = await prisma.prompt.findMany({
    where: buildPrismaWhere(options),
    include: { festival: true, tags: true, author: true },
    orderBy: options.sort === "trending" ? { copyCount: "desc" } : { createdAt: "desc" },
    skip: (page - 1) * take,
    take,
  });
  return rows.map(toDemoPrompt);
}

export async function countPromptData(options: ListOptions = {}): Promise<number> {
  if (!process.env.DATABASE_URL) {
    return filterDemoRows(options).length;
  }
  return prisma.prompt.count({ where: buildPrismaWhere(options) });
}

export async function listTrendingPromptData(take = 12): Promise<DemoPrompt[]> {
  if (!process.env.DATABASE_URL) {
    return [...demoPrompts]
      .filter((prompt) => prompt.status === "APPROVED")
      .sort((a, b) => b.copyCount - a.copyCount)
      .slice(0, take);
  }
  const since = new Date(Date.now() - 7 * 86400000);
  const copies = await prisma.copy.groupBy({
    by: ["promptId"],
    where: { copiedAt: { gte: since }, prompt: { status: "APPROVED" } },
    _count: { promptId: true },
    orderBy: { _count: { promptId: "desc" } },
    take,
  });
  if (copies.length === 0) return listPromptData({ sort: "trending", take });
  const prompts = await prisma.prompt.findMany({
    where: { id: { in: copies.map((copy) => copy.promptId) }, status: "APPROVED" },
    include: { festival: true, tags: true, author: true },
  });
  const byId = new Map(prompts.map((prompt) => [prompt.id, prompt]));
  return copies.flatMap((copy) => {
    const prompt = byId.get(copy.promptId);
    return prompt ? [toDemoPrompt(prompt)] : [];
  });
}
