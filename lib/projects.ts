import { prisma } from "@/lib/db";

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
  status: string;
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
      "Contributing to open source sounds simple until you actually try it. Good-first-issue labels are often stale, already claimed, or quietly require deep codebase knowledge.",
      "Argus removes that friction by continuously scanning GitHub repositories with conditional ETag polling, running Gemini AI classification on new issues, and computing a personalized 0-100 match score against your stack.",
    ],
    architecture: [
      {
        label: "web (Next.js 16)",
        detail: "Landing page, personalized issue feed, repository tracking, and keyboard-first triage UI (J/K, B/C/I).",
      },
      {
        label: "http-server (Express)",
        detail: "REST API handling GitHub OAuth, JWT session cookies, user skill profiles, and PostgreSQL queries.",
      },
      {
        label: "worker (BullMQ + Gemini)",
        detail: "Standalone Node worker using GitHub ETag headers to preserve rate limits, scoring difficulty and fit.",
      },
    ],
    screenshots: [
      {
        title: "Issue triage feed",
        caption: "Argus dashboard preview",
        imageUrl: "/argus-preview.png",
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
      "DraftlyAi is a Manifest V3 Chrome extension that helps you write thoughtful replies without staring at a blank comment box or rewriting the same point five times.",
      "Its content script detects focused textarea and contenteditable inputs on X, LinkedIn, Threads, and blogs, reads immediate post context, and inserts a concise draft directly into the host editor's input pipeline.",
    ],
    architecture: [
      {
        label: "Chrome Extension (Manifest V3)",
        detail: "React + Vite + Tailwind popup and content script tracking active comment boxes across SPAs.",
      },
      {
        label: "Backend API (Node / Express)",
        detail: "Stateless prompt assembly and generation endpoint with zero stored user comments.",
      },
      {
        label: "DOM insertion pipeline",
        detail: "Dispatches synthetic input events so React and Lexical editors register inserted drafts cleanly.",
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
    githubUrl: "https://github.com/Tarun-saxena",
    demoHref: "/experiments#retry-storm",
    overview: [
      "An interactive in-browser BullMQ failure and backoff simulator built to visualize why synchronized retries crush recovering upstreams.",
      "Adjust failure rate, base retry delay, max retries, and backoff strategy (fixed, exponential, or exponential + full jitter) to compare peak retries per second and dead-letter spillover.",
    ],
    architecture: [
      {
        label: "Discrete-tick queue engine",
        detail: "Simulates worker concurrency, transient upstream error rates, and delayed retry scheduling in real time.",
      },
      {
        label: "Backoff strategies",
        detail: "Side-by-side comparison of fixed intervals, exponential powers of two, and full jitter.",
      },
      {
        label: "Live throughput chart",
        detail: "Plots retries/sec spikes and computes total attempts, failed jobs, and peak concurrency.",
      },
    ],
    screenshots: [
      {
        title: "Retry spike chart",
        caption: "Exponential vs jittered backoff wave",
        kind: "metrics",
      },
      {
        title: "Worker queue loop",
        caption: "Incoming jobs -> failure gate -> jittered delay -> DLQ",
        kind: "diagram",
      },
    ],
  },
};

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 1,
    title: "Argus",
    slug: "argus",
    description:
      "Find open-source issues that actually fit you. Argus scans GitHub repos with ETag polling, scores difficulty with Gemini AI, and ranks matches.",
    status: "live",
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
    imageUrl: "/argus-preview.png",
    projectUrl: "https://github.com/Tarun-saxena/Argus",
    pinned: true,
    order: 1,
    ...EDITORIAL_META_BY_SLUG.argus,
    screenshots: EDITORIAL_META_BY_SLUG.argus.screenshots ?? [],
  },
  {
    id: 2,
    title: "DraftlyAi",
    slug: "draftly-ai",
    description:
      "AI-powered Manifest V3 Chrome extension that detects comment boxes on X, LinkedIn, Threads, and blogs to insert context-aware reply drafts.",
    status: "live",
    techStack: ["chrome", "react", "typescript", "tailwind", "nodejs", "express"],
    imageUrl: "/draftlyai-preview.png",
    projectUrl: "https://github.com/Tarun-saxena/DraftlyAi-ChromeExtension",
    pinned: true,
    order: 2,
    ...EDITORIAL_META_BY_SLUG["draftly-ai"],
    screenshots: EDITORIAL_META_BY_SLUG["draftly-ai"].screenshots ?? [],
  },
  {
    id: 3,
    title: "Retry-Storm Simulator",
    slug: "retry-storm-simulator",
    description:
      "Interactive BullMQ retry-storm simulator comparing fixed, exponential, and jittered backoff under high failure rates.",
    status: "live",
    techStack: ["typescript", "nextjs", "bullmq", "redis"],
    imageUrl: null,
    projectUrl: "/experiments#retry-storm",
    pinned: false,
    order: 3,
    ...EDITORIAL_META_BY_SLUG["retry-storm-simulator"],
    screenshots: EDITORIAL_META_BY_SLUG["retry-storm-simulator"].screenshots ?? [],
  },
];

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

  const defaultScreenshots: ProjectScreenshot[] = row.imageUrl
    ? [
        {
          title: `${row.title} preview`,
          caption: row.title,
          imageUrl: row.imageUrl,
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
        idx === 0 && shot.kind === "image" && row.imageUrl
          ? { ...shot, imageUrl: row.imageUrl }
          : shot
      )
    : defaultScreenshots;

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    status: row.status,
    techStack: row.techStack,
    imageUrl: row.imageUrl,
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

export async function getProjects(): Promise<ProjectItem[]> {
  try {
    const rows = await prisma.project.findMany({
      orderBy: [{ pinned: "desc" }, { order: "asc" }, { createdAt: "desc" }],
    });
    if (rows.length > 0) {
      return rows.map(enrichProject);
    }
  } catch (err) {
    console.warn("Falling back to DEFAULT_PROJECTS:", err);
  }
  return DEFAULT_PROJECTS;
}

export async function getProjectBySlug(slug: string): Promise<ProjectItem | null> {
  try {
    const row = await prisma.project.findUnique({
      where: { slug },
    });
    if (row) {
      return enrichProject(row);
    }
  } catch (err) {
    console.warn(`Falling back to DEFAULT_PROJECTS for slug "${slug}":`, err);
  }
  return DEFAULT_PROJECTS.find((p) => p.slug === slug) ?? null;
}
