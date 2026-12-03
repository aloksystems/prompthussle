import { Octokit } from "octokit";

export type GithubConfig = {
  token: string;
  owner: string;
  repo: string;
  branch: string;
};

export function getGithubConfig(): GithubConfig | null {
  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.GITHUB_OWNER;
  const repo = process.env.GITHUB_REPO;
  const branch = process.env.GITHUB_BRANCH || "main";
  if (!token || !owner || !repo) return null;
  return { token, owner, repo, branch };
}

export function isGithubConfigured() {
  return Boolean(getGithubConfig());
}

export function getCdnBase() {
  const config = getGithubConfig();
  return config ? `https://cdn.jsdelivr.net/gh/${config.owner}/${config.repo}@${config.branch}` : "";
}

export function resolveImageUrl(src: string) {
  if (/^https?:\/\//i.test(src)) return src;
  const base = getCdnBase();
  if (!base) return src;
  const clean = src.replace(/^\/?(public\/)?/, "");
  return `${base}/${clean}`;
}

function createOctokit() {
  const config = getGithubConfig();
  if (!config) {
    throw new Error("GitHub is not configured. Set GITHUB_TOKEN, GITHUB_OWNER and GITHUB_REPO.");
  }
  return { octokit: new Octokit({ auth: config.token }), config };
}

async function getFileSha(path: string) {
  const { octokit, config } = createOctokit();
  try {
    const { data } = await octokit.rest.repos.getContent({
      owner: config.owner,
      repo: config.repo,
      path,
      ref: config.branch,
    });
    if (Array.isArray(data)) return undefined;
    return data.sha;
  } catch (error) {
    if ((error as { status?: number }).status === 404) return undefined;
    throw error;
  }
}

export async function readRepoFileJson(path: string) {
  const { octokit, config } = createOctokit();
  try {
    const { data } = await octokit.rest.repos.getContent({
      owner: config.owner,
      repo: config.repo,
      path,
      ref: config.branch,
    });
    if (Array.isArray(data) || !("content" in data)) throw new Error(`Expected a readable single file: ${path}`);
    return JSON.parse(Buffer.from((data as { content: string }).content, "base64").toString("utf8")) as unknown;
  } catch (error) {
    if ((error as { status?: number }).status === 404) return null;
    throw error;
  }
}

export async function writeRepoFile(path: string, content: string | Buffer, message: string) {
  const { octokit, config } = createOctokit();
  const sha = await getFileSha(path);
  const contentBase64 = typeof content === "string"
    ? Buffer.from(content, "utf8").toString("base64")
    : content.toString("base64");
  await octokit.rest.repos.createOrUpdateFileContents({
    owner: config.owner,
    repo: config.repo,
    path,
    message,
    content: contentBase64,
    branch: config.branch,
    ...(sha ? { sha } : {}),
  });
}
