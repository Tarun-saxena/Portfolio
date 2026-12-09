import { NextResponse } from "next/server";
import { unstable_cache } from "next/cache";

const GITHUB_GRAPHQL_API = "https://api.github.com/graphql";
const CACHE_HEADERS = {
    "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
};

interface ContributionCalendar {
    totalContributions: number;
    weeks: {
        contributionDays: {
            color: string;
            contributionCount: number;
            date: string;
            weekday: number;
        }[];
    }[];
}

let lastCachedGithubResult: {
    provider: string;
    contributions: ContributionCalendar;
} | null = null;

const QUERY = `
  query($username: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $username) {
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              color
              contributionCount
              date
              weekday
            }
          }
        }
      }
    }
  }
`;

// Helper to generate realistic mockup contribution data if GITHUB_TOKEN is missing
function generateMockContributions() {
    const weeks = [];
    const today = new Date();
    const startDate = new Date();
    startDate.setFullYear(today.getFullYear() - 1);

    // Roll back to the nearest Sunday
    const startDay = startDate.getDay();
    startDate.setDate(startDate.getDate() - startDay);

    let currentDate = new Date(startDate);
    let total = 0;

    const colors = ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"];

    for (let w = 0; w < 53; w++) {
        const contributionDays = [];
        for (let d = 0; d < 7; d++) {
            // Generate a random commitment count with bias towards zero
            const countRand = Math.random();
            let count = 0;
            let color = colors[0];

            if (countRand > 0.8) {
                count = Math.floor(Math.random() * 4) + 1;
                color = colors[Math.min(count, colors.length - 1)];
                total += count;
            } else if (countRand > 0.65) {
                count = Math.floor(Math.random() * 2) + 1;
                color = colors[1];
                total += count;
            }

            contributionDays.push({
                color,
                contributionCount: count,
                date: currentDate.toISOString().split("T")[0],
                weekday: d,
            });

            currentDate.setDate(currentDate.getDate() + 1);
        }
        weeks.push({ contributionDays });
    }

    return {
        totalContributions: total,
        weeks,
    };
}

const fetchGithubCalendar = unstable_cache(
    async (username: string, token: string): Promise<ContributionCalendar> => {
        const to = new Date();
        to.setUTCHours(23, 59, 59, 999);
        const from = new Date(to);
        from.setUTCFullYear(to.getUTCFullYear() - 1);
        from.setUTCHours(0, 0, 0, 0);

        const variables = {
            username,
            from: from.toISOString(),
            to: to.toISOString(),
        };

        const res = await fetch(GITHUB_GRAPHQL_API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ query: QUERY, variables }),
            next: { revalidate: 3600 },
        });

        if (!res.ok) {
            throw new Error(`GitHub API returned status: ${res.status}`);
        }

        const data = await res.json();

        if (data.errors) {
            console.error("GitHub GraphQL errors:", data.errors);
            throw new Error("GitHub GraphQL query errors");
        }

        const calendar = data.data?.user?.contributionsCollection?.contributionCalendar as
            | ContributionCalendar
            | undefined;
        if (!calendar) {
            throw new Error("Invalid GitHub user response or calendar data");
        }

        return calendar;
    },
    ["github-contributions"],
    { revalidate: 3600, tags: ["github-contributions"] }
);

export async function GET() {
    const username = process.env.GITHUB_USERNAME;
    const token = process.env.GITHUB_TOKEN;

    if (!username || !token) {
        console.warn("GITHUB_USERNAME or GITHUB_TOKEN environment variables are missing. Serving realistic mock contributions.");
        return NextResponse.json(
            {
                provider: "mock",
                contributions: generateMockContributions(),
            },
            { headers: CACHE_HEADERS }
        );
    }

    try {
        const calendar = await fetchGithubCalendar(username, token);
        const payload = {
            provider: "github",
            contributions: calendar,
        };
        lastCachedGithubResult = payload;

        return NextResponse.json(payload, { headers: CACHE_HEADERS });
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        console.error("Failed to fetch from GitHub API:", message);
        if (lastCachedGithubResult) {
            return NextResponse.json(lastCachedGithubResult, {
                headers: CACHE_HEADERS,
            });
        }
        return NextResponse.json(
            {
                provider: "fallback-mock",
                contributions: generateMockContributions(),
            },
            { headers: CACHE_HEADERS }
        );
    }
}
