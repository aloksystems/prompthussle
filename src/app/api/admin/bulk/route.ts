import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { isSupportedImageUrl } from "@/lib/image-url";
import { persistPrompts, readFestivals, readPrompts, readTools, RepoPrompt } from "@/lib/repo-store";

type BulkRow = {
  title?: string;
  prompt_text?: string;
  festival?: string;
  tool?: string;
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
  const [prompts, festivals, tools] = await Promise.all([readPrompts(), readFestivals(), readTools()]);
  const festivalLookup = new Set((festivals ?? []).map((festival) => festival.toLowerCase()));
  const toolLookup = new Set((tools ?? []).map((tool) => tool.toLowerCase()));
  const created: RepoPrompt[] = [];
  const now = new Date().toISOString().slice(0, 10);

  for (const [index, row] of body.rows.entries()) {
    const festival = row.festival?.trim() ?? "";
    const tool = row.tool?.trim() ?? "";
    if (!row.title?.trim() || !row.prompt_text?.trim() || !row.image_url || !isSupportedImageUrl(row.image_url)) {
      return NextResponse.json({ error: `Row ${index + 1} needs a title, prompt_text, and a supported HTTPS image_url.` }, { status: 400 });
    }
    if (!festivalLookup.has(festival.toLowerCase()) || !toolLookup.has(tool.toLowerCase())) {
      return NextResponse.json({ error: `Row ${index + 1}: festival or tool is not in your categories.` }, { status: 400 });
    }
    const id = `${row.title.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${now}`;
    created.push({
      id: id.length > 80 ? id.slice(-80) : id,
      title: row.title.trim(),
      description: row.description?.trim() ?? "",
      promptText: row.prompt_text.trim(),
      image: row.image_url.trim(),
      festival,
      tool,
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
