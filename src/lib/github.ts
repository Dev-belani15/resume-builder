import { createId, type ProjectItem } from "./resume";

export interface GitHubRepoSummary {
  id: number;
  name: string;
  description: string;
  language: string | null;
  topics: string[];
  htmlUrl: string;
  stargazersCount: number;
  fork: boolean;
  updatedAt: string;
}

interface RawGitHubRepo {
  id: number;
  name: string;
  description: string | null;
  language: string | null;
  topics?: string[];
  html_url: string;
  stargazers_count: number;
  fork: boolean;
  updated_at: string;
}

export async function fetchPublicGitHubRepos(
  username: string,
): Promise<GitHubRepoSummary[]> {
  const clean = username.trim().replace(/^@/, "");
  if (!clean || !/^[a-zA-Z0-9-]+$/.test(clean)) {
    throw new Error("Please enter a valid GitHub username (letters, numbers, or hyphens).");
  }

  let response: Response;
  try {
    response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(clean)}/repos?sort=updated&per_page=30&type=owner`,
      {
        headers: {
          Accept: "application/vnd.github+json",
        },
      },
    );
  } catch {
    throw new Error(
      "Could not reach GitHub right now. Check your connection and try again.",
    );
  }

  if (response.status === 404) {
    throw new Error(`GitHub user "${clean}" was not found. Double-check the spelling.`);
  }

  if (response.status === 403 || response.status === 429) {
    throw new Error(
      "GitHub public API rate limit reached (60 requests/hour). Please wait a few minutes and try again.",
    );
  }

  if (!response.ok) {
    throw new Error(`GitHub API error (HTTP ${response.status}). Please try again.`);
  }

  const raw = (await response.json()) as RawGitHubRepo[];
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new Error(`"${clean}" has no public repositories available to import.`);
  }

  return raw
    .map((repo) => ({
      id: repo.id,
      name: repo.name,
      description: repo.description?.trim() ?? "",
      language: repo.language,
      topics: Array.isArray(repo.topics) ? repo.topics : [],
      htmlUrl: repo.html_url,
      stargazersCount: repo.stargazers_count ?? 0,
      fork: Boolean(repo.fork),
      updatedAt: repo.updated_at,
    }))
    .sort((a, b) => {
      if (a.fork !== b.fork) return a.fork ? 1 : -1;
      return b.stargazersCount - a.stargazersCount;
    });
}

export function repoToProjectItem(repo: GitHubRepoSummary): ProjectItem {
  const techSet = new Set<string>();
  if (repo.language) techSet.add(repo.language);
  for (const topic of repo.topics.slice(0, 5)) {
    if (topic.trim()) techSet.add(topic.trim());
  }

  const bullets: string[] = [];
  if (repo.description) {
    bullets.push(repo.description);
  }

  return {
    id: createId("proj"),
    name: repo.name,
    description: repo.description,
    tech: Array.from(techSet),
    link: repo.htmlUrl,
    bullets,
  };
}
