import { readdir, readFile } from "node:fs/promises";
import { join, extname, basename } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { Octokit } from "octokit";

const owner = process.env.GITHUB_OWNER;
const repo = process.env.GITHUB_REPO;
const token = process.env.GITHUB_TOKEN;
const branch = process.env.GITHUB_BRANCH || "main";
const sourceDir = process.argv[2];

if (!owner || !repo || !token || !sourceDir) {
  console.error("\nUsage:");
  console.error("  set GITHUB_OWNER=... GITHUB_REPO=... GITHUB_TOKEN=...");
  console.error("  npm run convert-images -- \"C:/path/to/images\"\n");
  process.exit(1);
}

const supports = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"]);
const octokit = new Octokit({ auth: token });

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else if (supports.has(extname(entry.name).toLowerCase())) files.push(full);
  }
  return files;
}

async function getFileSha(path) {
  try {
    const { data } = await octokit.rest.repos.getContent({ owner, repo, path, ref: branch });
    if (!Array.isArray(data)) return data.sha;
  } catch (error) {
    if (error.status !== 404) throw error;
  }
  return undefined;
}

async function uploadAvif(filePath) {
  const sharp = (await import("sharp")).default;
  const base = basename(filePath, extname(filePath)).replace(/[^\w.-]+/g, "-");
  const outPath = `public/images/${base}.avif`;
  const buffer = await sharp(await readFile(filePath)).rotate().resize(1200, 1500, { fit: "inside", withoutEnlargement: true }).avif({ quality: 70 }).toBuffer();
  const sha = await getFileSha(outPath);
  await octokit.rest.repos.createOrUpdateFileContents({
    owner, repo, path: outPath, branch,
    message: `Convert ${base} to AVIF`,
    content: buffer.toString("base64"),
    ...(sha ? { sha } : {}),
  });
  return outPath;
}

const files = await walk(sourceDir);
if (files.length === 0) {
  console.error("No supported images found (jpg/png/webp/avif/gif).");
  process.exit(1);
}

console.log(`Found ${files.length} image(s). Converting to AVIF and pushing…`);
const uploaded = [];
for (const file of files) {
  const path = await uploadAvif(file);
  uploaded.push(path);
  console.log(`  ✓ ${path}`);
  await delay(300); // keep within API rate limits
}

console.log(`\nDone. ${uploaded.length} AVIF image(s) pushed to ${owner}/${repo}@${branch}`);
console.log("Now reference them in data/prompts.json with the 'image' field set to e.g. 'public/images/name.avif'.");
