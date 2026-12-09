export interface MergedPr {
  id: number;
  title: string;
  url: string;
  repo: string;
  mergedAt: string;
  formattedDate: string;
}

interface GitHubSearchItem {
  id: number;
  title: string;
  html_url: string;
  repository_url: string;
  closed_at: string | null;
  pull_request?: {
    merged_at?: string | null;
  };
}

interface GitHubSearchResponse {
  items?: GitHubSearchItem[];
}

function parseRepoName(repositoryUrl: string): string {
  const match = repositoryUrl.match(/\/repos\/([^/]+\/[^/]+)$/);
  return match ? match[1] : repositoryUrl;
}

function formatPrDate(iso: string | null): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export async function getMergedPrs(): Promise<MergedPr[]> {
  try {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": "tarun-portfolio",
    };

    const token = process.env.GITHUB_TOKEN;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const url =
      "https://api.github.com/search/issues?q=author:Tarun-saxena+type:pr+is:merged+-user:Tarun-saxena&sort=updated&order=desc&per_page=10";

    const res = await fetch(url, {
      headers,
      next: { revalidate: 3600 },
    });

    if (!res.ok) return [];

    const data = (await res.json()) as GitHubSearchResponse;
    const items = Array.isArray(data.items) ? data.items : [];

    return items
      .map((item) => {
        const mergedAt = item.pull_request?.merged_at ?? item.closed_at ?? "";
        return {
          id: item.id,
          title: item.title,
          url: item.html_url,
          repo: parseRepoName(item.repository_url),
          mergedAt,
          formattedDate: formatPrDate(mergedAt),
        };
      })
      .sort((a, b) => Date.parse(b.mergedAt) - Date.parse(a.mergedAt))
      .slice(0, 6);
  } catch {
    return [];
  }
}
