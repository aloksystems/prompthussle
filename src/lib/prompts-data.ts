import { unstable_cache } from "next/cache";
import { getPrompt, Prompt, prompts, festivals as festivalOptions, tools as toolOptions } from "@/lib/prompts";
import { resolveImageUrl } from "@/lib/github";
import type { RepoPrompt } from "@/lib/repo-store";

function mapRepoPrompt(record: RepoPrompt): Prompt {
  return {
    id: record.id,
    title: record.title,
    description: record.description ?? "",
    promptText: record.promptText,
    imageUrl: resolveImageUrl(record.image),
    festival: record.festival,
    tool: record.tool ?? "",
    author: record.author || "PromptHussle Studio",
    createdAt: record.createdAt,
    views: record.views ?? 0,
    copies: record.copies ?? 0,
  };
}

const loadAllPrompts = unstable_cache(async (): Promise<Prompt[]> => {
  const { isRepoBackendEnabled, readPrompts } = await import("@/lib/repo-store");
  if (!isRepoBackendEnabled()) return prompts;
  const data = await readPrompts();
  return Array.isArray(data) ? data.map(mapRepoPrompt) : [];
}, ["github-prompts"], { revalidate: 60, tags: ["github-prompts"] });

export function getPublicPrompts() {
  return loadAllPrompts();
}

const loadPublicPrompt = unstable_cache(async (id: string): Promise<Prompt | undefined> => {
  const { isRepoBackendEnabled } = await import("@/lib/repo-store");
  if (!isRepoBackendEnabled()) return getPrompt(id);
  const all = await loadAllPrompts();
  return all.find((prompt) => prompt.id === id);
}, ["github-prompt"], { revalidate: 60, tags: ["github-prompts"] });

export function getPublicPrompt(id: string) {
  return loadPublicPrompt(id);
}

const loadFilters = unstable_cache(async () => {
  const { isRepoBackendEnabled, readFestivals, readPrompts, readTools } = await import("@/lib/repo-store");
  if (!isRepoBackendEnabled()) {
    return { festivals: [...festivalOptions], tools: [...toolOptions] };
  }
  const [rawFestivals, rawTools, promptsData] = await Promise.all([readFestivals(), readTools(), readPrompts()]);
  const derivedFestivals = [...new Set((promptsData ?? []).map((prompt) => prompt.festival).filter(Boolean))];
  const derivedTools = [...new Set((promptsData ?? []).map((prompt) => prompt.tool).filter(Boolean))];
  return {
    festivals: ["All festivals", ...new Set([...rawFestivals, ...derivedFestivals])],
    tools: ["All tools", ...new Set([...rawTools, ...derivedTools])],
  };
}, ["github-filters"], { revalidate: 60, tags: ["github-prompts"] });

export function getPublicFilters() {
  return loadFilters();
}
