import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { isSupportedImageUrl } from "@/lib/image-url";
import { persistPrompts, readFestivals, readPrompts, RepoPrompt } from "@/lib/repo-store";

type BulkRow = {
  title?: string;
  prompt_text?: string;
  festival?: string;
  image_url?: string;
  description?: string;
  author?: string;
};

export async function POST(request: Request) {
  if (!(await getAdminSession())) return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  const body = await request.json() as { rows?: BulkRow[] };
  if (!Array.isArray(body.rows) || body.rows.length === 0 || body.rows.length > 500) {
    return NextResponse.json({ error: "Upload between 1 and 500 prompt rows at a time." }, { status: 400 });
  }
  const [prompts, festivals] = await Promise.all([readPrompts(), readFestivals()]);
  const festivalLookup = new Set((festivals ?? []).map((festival) => festival.toLowerCase()));
  const created: RepoPrompt[] = [];
  const now = new Date().toISOString().slice(0, 10);

  for (const [index, row] of body.rows.entries()) {
    const festival = row.festival?.trim() ?? "";
    if (!row.title?.trim() || !row.prompt_text?.trim() || !row.image_url || !isSupportedImageUrl(row.image_url)) {
      return NextResponse.json({ error: `Row ${index + 1} needs a title, prompt_text, and a supported HTTPS image_url.` }, { status: 400 });
    }
    if (!festivalLookup.has(festival.toLowerCase())) {
      return NextResponse.json({ error: `Row ${index + 1}: festival is not in your categories.` }, { status: 400 });
    }
    const id = `${row.title.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${now}`;
    created.push({
      id: id.length > 80 ? id.slice(-80) : id,
      title: row.title.trim(),
      description: row.description?.trim() ?? "",
      promptText: row.prompt_text.trim(),
      image: row.image_url.trim(),
      festival,
      author: row.author?.trim() || "PromptHussle Studio",
      createdAt: now,
      views: 0,
      copies: 0,
    });
  }

  await persistPrompts([...created, ...prompts]);
  revalidateTag("github-prompts");
  return NextResponse.json({ imported: created.length }, { status: 201 });
}
