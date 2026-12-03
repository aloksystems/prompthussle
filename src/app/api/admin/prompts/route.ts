import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { resolveImageUrl } from "@/lib/github";
import { isSupportedImageUrl } from "@/lib/image-url";
import { persistPrompts, readPrompts, RepoPrompt } from "@/lib/repo-store";

type PromptInput = {
  id?: string;
  title?: string;
  description?: string;
  prompt_text?: string;
  image_url?: string;
  image_path?: string | null;
  festival_id?: string;
  tool_id?: string;
};

function toRow(prompt: RepoPrompt) {
  return {
    id: prompt.id,
    title: prompt.title,
    description: prompt.description ?? "",
    prompt_text: prompt.promptText,
    image_url: resolveImageUrl(prompt.image),
    image_path: prompt.image.startsWith("public/") ? prompt.image : null,
    status: "published",
    views: prompt.views ?? 0,
    copies: prompt.copies ?? 0,
    created_at: prompt.createdAt,
    festival: { id: prompt.festival, name: prompt.festival },
    tool: { id: prompt.tool, name: prompt.tool },
  };
}

function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function applyInput(prompt: RepoPrompt, input: PromptInput): RepoPrompt {
  return {
    ...prompt,
    title: (input.title ?? prompt.title).trim(),
    description: (input.description ?? prompt.description ?? "").trim(),
    promptText: (input.prompt_text ?? prompt.promptText).trim(),
    image: input.image_path || input.image_url || prompt.image,
    festival: input.festival_id || prompt.festival,
    tool: input.tool_id || prompt.tool,
  };
}

export async function GET() {
  if (!(await getAdminSession())) return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  const prompts = await readPrompts();
  return NextResponse.json({ prompts: prompts.map(toRow) });
}

export async function POST(request: Request) {
  if (!(await getAdminSession())) return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  const input = await request.json() as PromptInput;
  if (!input.title?.trim() || !input.prompt_text?.trim() || !input.festival_id || !input.tool_id || !(input.image_path || (input.image_url && isSupportedImageUrl(input.image_url)))) {
    return NextResponse.json({ error: "Complete the title, prompt, image, festival and tool fields." }, { status: 400 });
  }
  const existing = await readPrompts();
  let id = slugify(input.title);
  if (!id) return NextResponse.json({ error: "Use a title with letters or numbers." }, { status: 400 });
  if (existing.some((prompt) => prompt.id === id)) id = `${id}-${Date.now().toString(36)}`;
  const created: RepoPrompt = applyInput({
    id,
    title: "",
    description: "",
    promptText: "",
    image: "",
    festival: "",
    tool: "",
    author: "PromptHussle Studio",
    createdAt: new Date().toISOString().slice(0, 10),
    views: 0,
    copies: 0,
  }, input);
  await persistPrompts([created, ...existing]);
  revalidateTag("github-prompts");
  return NextResponse.json({ id: created.id }, { status: 201 });
}

export async function PUT(request: Request) {
  if (!(await getAdminSession())) return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  const input = await request.json() as PromptInput;
  if (!input.id) return NextResponse.json({ error: "A prompt ID is required." }, { status: 400 });
  const prompts = await readPrompts();
  const index = prompts.findIndex((prompt) => prompt.id === input.id);
  if (index === -1) return NextResponse.json({ error: "Prompt not found." }, { status: 404 });
  prompts[index] = applyInput(prompts[index], input);
  await persistPrompts(prompts);
  revalidateTag("github-prompts");
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!(await getAdminSession())) return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  const body = await request.json() as { id?: string };
  if (!body.id) return NextResponse.json({ error: "A prompt ID is required." }, { status: 400 });
  const prompts = await readPrompts();
  const next = prompts.filter((prompt) => prompt.id !== body.id);
  if (next.length === prompts.length) return NextResponse.json({ error: "Prompt not found." }, { status: 404 });
  await persistPrompts(next);
  revalidateTag("github-prompts");
  return NextResponse.json({ ok: true });
}
