import { PrismaClient, PromptStyle, SubjectType } from "@prisma/client";
import { demoPrompts, festivals } from "../lib/catalog";

const prisma = new PrismaClient();

async function main() {
  const festivalIds = new Map<string, string>();

  for (const festival of festivals) {
    const saved = await prisma.festival.upsert({
      where: { slug: festival.slug },
      update: {
        name: festival.name,
        description: festival.description,
        heroImageUrl: festival.heroImageUrl,
        sortOrder: festival.sortOrder,
      },
      create: {
        name: festival.name,
        slug: festival.slug,
        description: festival.description,
        heroImageUrl: festival.heroImageUrl,
        sortOrder: festival.sortOrder,
      },
    });
    festivalIds.set(festival.slug, saved.id);
  }

  for (const prompt of demoPrompts) {
    const festivalId = festivalIds.get(prompt.festival.slug);
    if (!festivalId) throw new Error(`Missing seeded festival: ${prompt.festival.slug}`);
    const saved = await prisma.prompt.upsert({
      where: { slug: prompt.slug },
      update: {
        title: prompt.title,
        promptText: prompt.promptText,
        negativePrompt: prompt.negativePrompt,
        exampleImageUrl: prompt.exampleImageUrl,
        aspectRatio: prompt.aspectRatio,
        subjectType: prompt.subjectType as SubjectType,
        style: prompt.style as PromptStyle,
        worksBestWith: prompt.worksBestWith,
        isPremium: prompt.isPremium,
        isFeatured: prompt.isFeatured,
        festivalId,
        status: "APPROVED",
      },
      create: {
        title: prompt.title,
        slug: prompt.slug,
        promptText: prompt.promptText,
        negativePrompt: prompt.negativePrompt,
        exampleImageUrl: prompt.exampleImageUrl,
        aspectRatio: prompt.aspectRatio,
        subjectType: prompt.subjectType as SubjectType,
        style: prompt.style as PromptStyle,
        worksBestWith: prompt.worksBestWith,
        isPremium: prompt.isPremium,
        isFeatured: prompt.isFeatured,
        festivalId,
        status: "APPROVED",
        tags: { create: prompt.tags.map((tag) => ({ tag })) },
      },
    });
    await prisma.promptTag.deleteMany({ where: { promptId: saved.id } });
    await prisma.promptTag.createMany({
      data: prompt.tags.map((tag) => ({ promptId: saved.id, tag })),
    });
  }

  console.log(`Seeded ${festivals.length} festivals and ${demoPrompts.length} prompts.`);
}

main()
  .catch((error: unknown) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
