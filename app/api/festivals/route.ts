import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { festivals } from "@/lib/catalog";

export const dynamic = "force-dynamic";

function demoFestivals() {
  return festivals.map((festival) => ({
    id: festival.slug,
    name: festival.name,
    slug: festival.slug,
    _count: { prompts: 0 },
  }));
}

export async function GET() {
  if (!process.env.DATABASE_URL) {
    // Demo-mode: serve the catalog so the UI still works without a database.
    return NextResponse.json({ festivals: demoFestivals() });
  }

  try {
    const dbFestivals = await prisma.festival.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { prompts: { where: { status: "APPROVED" } } } } },
    });
    return NextResponse.json({ festivals: dbFestivals });
  } catch (error) {
    console.warn("prompthussle: festivals query failed, falling back to demo data.", error);
    return NextResponse.json({ festivals: demoFestivals() });
  }
}
