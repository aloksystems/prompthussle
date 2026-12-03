import crypto from "crypto";
import { isGithubConfigured, resolveImageUrl, writeRepoFile } from "@/lib/github";

export type RepoPrompt = {
  id: string;
  title: string;
  description: string;
  promptText: string;
  image: string;
  festival: string;
  tool?: string;
  author: string;
  createdAt: string;
  views: number;
  copies: number;
};

const PROMPTS_PATH = "data/prompts.json";
const FESTIVALS_PATH = "data/festivals.json";
const TOOLS_PATH = "data/tools.json";

export function isRepoBackendEnabled() {
  return isGithubConfigured();
}

export async function readPrompts(): Promise<RepoPrompt[]> {
  if (!isRepoBackendEnabled()) return [];
  const { readRepoFileJson } = await import("@/lib/github");
  const data = await readRepoFileJson(PROMPTS_PATH);
  return Array.isArray(data) ? (data as RepoPrompt[]) : [];
}

export async function readFestivals(): Promise<string[]> {
  if (!isRepoBackendEnabled()) return [];
  const { readRepoFileJson } = await import("@/lib/github");
  const data = await readRepoFileJson(FESTIVALS_PATH);
  return Array.isArray(data) ? data.map(String) : [];
}

export async function readTools(): Promise<string[]> {
  if (!isRepoBackendEnabled()) return [];
  const { readRepoFileJson } = await import("@/lib/github");
  const data = await readRepoFileJson(TOOLS_PATH);
  return Array.isArray(data) ? data.map(String) : [];
}

function jsonFile(content: unknown) {
  return `${JSON.stringify(content, null, 2)}\n`;
}

export async function persistPrompts(prompts: RepoPrompt[]) {
  await writeRepoFile(PROMPTS_PATH, jsonFile(prompts), `Update ${prompts.length} prompts`);
}

export async function persistFestivals(festivals: string[]) {
  await writeRepoFile(FESTIVALS_PATH, jsonFile(festivals), "Update festival categories");
}

export async function persistTools(tools: string[]) {
  await writeRepoFile(TOOLS_PATH, jsonFile(tools), "Update AI tools");
}

export async function uploadPromptImage(file: File): Promise<{ path: string; url: string }> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const sharp = (await import("sharp")).default;
  const avif = await sharp(buffer, { animated: false }).rotate().resize(1200, 1500, { fit: "inside", withoutEnlargement: true }).avif({ quality: 70 }).toBuffer();
  const id = crypto.randomUUID();
  const path = `public/images/${id}.avif`;
  await writeRepoFile(path, avif, `Add image ${id}.avif`);
  return { path, url: resolveImageUrl(path) };
}
