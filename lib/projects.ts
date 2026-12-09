import { cache } from "react";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import {
  PROJECT_STATUS,
  resolveProjectStatus,
  type ProjectStatus,
} from "@/lib/project-status";

export { PROJECT_STATUS, resolveProjectStatus, type ProjectStatus };

export interface ProjectScreenshot {
  title: string;
  caption: string;
  imageUrl?: string;
  kind: "image" | "diagram" | "metrics";
}

export interface ProjectItem {
  id: number;
  title: string;
  slug: string;
  description: string;
  status: ProjectStatus;
  techStack: string[];
  imageUrl: string | null;
  projectUrl: string | null;
  pinned: boolean;
  order: number;
  year: string;
  githubUrl?: string | null;
  backendGithubUrl?: string | null;
  demoHref?: string | null;
  overview?: string[];
  architecture?: { label: string; detail: string }[];
  screenshots: ProjectScreenshot[];
}

interface EditorialMeta {
  year: string;
  githubUrl?: string | null;
  backendGithubUrl?: string | null;
  demoHref?: string | null;
  overview?: string[];
  architecture?: { label: string; detail: string }[];
  screenshots?: ProjectScreenshot[];
}

const EDITORIAL_META_BY_SLUG: Record<string, EditorialMeta> = {
  argus: {
    year: "2026",
    githubUrl: "https://github.com/Tarun-saxena/Argus",
    overview: [
      "I kept wasting hours digging through GitHub repos for good-first-issues that were already claimed, outdated, or too deep in the codebase. I built Argus to watch repositories I care about and score incoming issues against my actual stack.",
      "The main constraint was staying well under GitHub's rate limit while polling dozens of repos. Each repository stores its last ETag header and sends conditional requests, so 304 Not Modified responses cost zero quota and only new issues reach the BullMQ and Gemini worker.",
    ],
    architecture: [
      {
        label: "web (Next.js 16)",
        detail: "Issue feed, repo tracker, and keyboard-first triage UI (J/K, B/C/I).",
      },
      {
        label: "http-server (Express)",
        detail: "GitHub OAuth, JWT session cookies, skill profiles, and PostgreSQL queries.",
      },
      {
        label: "worker (BullMQ + Gemini)",
        detail: "ETag polling loop, difficulty classification, and 0–100 match scoring.",
      },
    ],
    screenshots: [
      {
        title: "Issue triage feed",
        caption: "Argus dashboard preview",
        imageUrl: "/argus-preview.webp",
        kind: "image",
      },
      {
        title: "Turborepo pipeline",
        caption: "ETag polling -> BullMQ -> Gemini -> Match Score",
        kind: "diagram",
      },
      {
        title: "Rate-limit budget",
        caption: "304 Not Modified responses keep polling quota near zero",
        kind: "metrics",
      },
    ],
  },
  "draftly-ai": {
    year: "2026",
    githubUrl: "https://github.com/Tarun-saxena/DraftlyAi-ChromeExtension",
    backendGithubUrl: "https://github.com/Tarun-saxena/DraftlyAi-Backend",
    overview: [
      "Writing replies across X, LinkedIn, and Threads meant constantly switching tabs or staring at an empty comment box. I built a Manifest V3 Chrome extension that reads the post you're replying to and drops a concise draft straight into the editor.",
      "Modern React and Lexical editors ignore plain element.value assignments, so the content script dispatches synthetic input events to update the host editor's internal state cleanly.",
    ],
    architecture: [
      {
        label: "extension (Manifest V3)",
        detail: "React + Vite popup and content script tracking active textarea and contenteditable nodes.",
      },
      {
        label: "api (Node / Express)",
        detail: "Stateless prompt assembly and generation endpoint; zero user comments stored.",
      },
      {
        label: "dom-bridge",
        detail: "Synthetic input event dispatcher compatible with React and Lexical editors.",
      },
    ],
    screenshots: [
      {
        title: "Extension overlay",
        caption: "DraftlyAi inline comment drafting",
        imageUrl: "/draftlyai-preview.png",
        kind: "image",
      },
      {
        title: "Context detection",
        caption: "Focus observer -> thread extractor -> DOM insertion",
        kind: "diagram",
      },
    ],
  },
  "retry-storm-simulator": {
    year: "2026",
    githubUrl: "https://github.com/Tarun-saxena/bullmq-retry-storm-sim",
    overview: [
      "Fixed-interval retries look harmless until a downstream API goes down for 3 seconds and every failed job wakes up at the exact same millisecond. I built this harness to measure how different BullMQ backoff settings behave when a dependency recovers.",
      "Running 300 concurrent jobs against a 60 req/s API cap showed why plain exponential backoff still causes synchronized spikes, while exponential backoff with full jitter spreads the load cleanly under capacity.",
    ],
    architecture: [
      {
        label: "harness (BullMQ + Redis)",
        detail: "Simulates 300 concurrent jobs, a 3s downstream outage, and a 60 req/s API cap.",
      },
      {
        label: "backoff-strategies",
        detail: "Benchmarks exponential, exponential + full jitter, and exponential + equal jitter.",
      },
    ],
    screenshots: [],
  },
};

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 1,
    title: "Argus",
    slug: "argus",
    description:
      "Finds open source issues that fit your skills. It scans GitHub repos and uses Gemini to rate how hard each issue is.",
    status: resolveProjectStatus("argus", "https://github.com/Tarun-saxena/Argus"),
    techStack: [
      "nextjs",
      "react",
      "typescript",
      "tailwind",
      "express",
      "nodejs",
      "redis",
      "postgresql",
      "prisma",
      "docker",
    ],
    imageUrl: "/argus-preview.webp",
    projectUrl: "https://github.com/Tarun-saxena/Argus",
    pinned: true,
    order: 1,
    ...EDITORIAL_META_BY_SLUG.argus,
    screenshots: EDITORIAL_META_BY_SLUG.argus.screenshots ?? [],
  },
  {
    id: 3,
    title: "Retry Storm Simulator",
    slug: "retry-storm-simulator",
    description:
      "Compares how different queue retry settings behave when an API goes down, and which ones avoid a retry storm.",
    status: resolveProjectStatus(
      "retry-storm-simulator",
      "https://github.com/Tarun-saxena/bullmq-retry-storm-sim"
    ),
    techStack: ["Node.js", "BullMQ", "Redis"],
    imageUrl: "/projects/retry-storm-chart-black.webp",
    projectUrl: "https://github.com/Tarun-saxena/bullmq-retry-storm-sim",
    pinned: false,
    order: 2,
    ...EDITORIAL_META_BY_SLUG["retry-storm-simulator"],
    screenshots: [],
  },
  {
    id: 2,
    title: "DraftlyAi",
    slug: "draftly-ai",
    description:
      "AI-powered Manifest V3 Chrome extension that detects comment boxes on X, LinkedIn, Threads, and blogs to insert context-aware reply drafts.",
    status: resolveProjectStatus(
      "draftly-ai",
      "https://github.com/Tarun-saxena/DraftlyAi-ChromeExtension"
    ),
    techStack: ["chrome", "react", "typescript", "tailwind", "nodejs", "express"],
    imageUrl: "/draftlyai-preview.png",
    projectUrl: "https://github.com/Tarun-saxena/DraftlyAi-ChromeExtension",
    pinned: true,
    order: 3,
    ...EDITORIAL_META_BY_SLUG["draftly-ai"],
    screenshots: EDITORIAL_META_BY_SLUG["draftly-ai"].screenshots ?? [],
  },
];

function normalizeImageUrl(imageUrl: string | null): string | null {
  if (!imageUrl) return null;
  if (imageUrl === "/argus-preview.png") return "/argus-preview.webp";
  if (
    imageUrl === "/work/retry-storm-chart-black.png" ||
    imageUrl === "/projects/retry-storm-chart-black.png"
  ) {
    return "/projects/retry-storm-chart-black.webp";
  }
  if (imageUrl.startsWith("/work/")) {
    return imageUrl.replace(/^\/work\//, "/projects/");
  }
  return imageUrl;
}

function enrichProject(row: {
  id: number;
  title: string;
  slug: string;
  description: string;
  status: string;
  techStack: string[];
  imageUrl: string | null;
  projectUrl: string | null;
  pinned: boolean;
  order: number;
  createdAt?: Date;
}): ProjectItem {
  const meta = EDITORIAL_META_BY_SLUG[row.slug];
  const year =
    meta?.year ??
    (row.createdAt ? String(new Date(row.createdAt).getFullYear()) : "2026");

  const normalizedImageUrl = normalizeImageUrl(row.imageUrl);

  const defaultScreenshots: ProjectScreenshot[] = normalizedImageUrl
    ? [
        {
          title: `${row.title} preview`,
          caption: row.title,
          imageUrl: normalizedImageUrl,
          kind: "image",
        },
      ]
    : [
        {
          title: row.title,
          caption: row.techStack.slice(0, 4).join(" · ") || "System overview",
          kind: "diagram",
        },
      ];

  const screenshots = meta?.screenshots
    ? meta.screenshots.map((shot, idx) =>
        idx === 0 && shot.kind === "image" && normalizedImageUrl
          ? { ...shot, imageUrl: normalizedImageUrl }
          : shot
      )
    : defaultScreenshots;

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    status: resolveProjectStatus(row.slug, row.projectUrl),
    techStack: row.techStack,
    imageUrl: normalizedImageUrl,
    projectUrl: row.projectUrl,
    pinned: row.pinned,
    order: row.order,
    year,
    githubUrl: meta?.githubUrl ?? row.projectUrl,
    backendGithubUrl: meta?.backendGithubUrl ?? null,
    demoHref: meta?.demoHref ?? null,
    overview: meta?.overview,
    architecture: meta?.architecture,
    screenshots,
  };
}

const FEATURED_SLUG_ORDER: Record<string, number> = {
  argus: 0,
  "retry-storm-simulator": 1,
  "draftly-ai": 2,
};

const getCachedProjects = unstable_cache(
  async (): Promise<ProjectItem[]> => {
    try {
      const rows = await prisma.project.findMany({
        orderBy: [{ pinned: "desc" }, { order: "asc" }, { createdAt: "desc" }],
      });
      if (rows.length > 0) {
        return rows
          .map(enrichProject)
          .sort((a, b) => {
            const rankA = FEATURED_SLUG_ORDER[a.slug] ?? Number.MAX_SAFE_INTEGER;
            const rankB = FEATURED_SLUG_ORDER[b.slug] ?? Number.MAX_SAFE_INTEGER;
            return rankA - rankB;
          });
      }
    } catch (err) {
      console.warn("Falling back to DEFAULT_PROJECTS:", err);
    }
    return DEFAULT_PROJECTS;
  },
  ["projects"],
  { tags: ["projects"], revalidate: 300 }
);

export const getProjects = cache(async (): Promise<ProjectItem[]> => {
  return getCachedProjects();
});

export async function getProjectBySlug(slug: string): Promise<ProjectItem | null> {
  const projects = await getProjects();
  return projects.find((p) => p.slug === slug) ?? null;
}
