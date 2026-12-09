import React from "react";
import {
  SiTypescript,
  SiNextdotjs,
  SiNodedotjs,
  SiMongodb,
  SiJavascript,
  SiExpress,
  SiRedis,
  SiDocker,
  SiTailwindcss,
  SiPrometheus,
  SiGrafana,
  SiPostgresql,
  SiKubernetes,
  SiPostman,
  SiPrisma,
  SiGithub,
} from "react-icons/si";
import { FaReact, FaAws } from "react-icons/fa";
import { GiChargingBull } from "react-icons/gi";

interface IconEntry {
  colorClass: string;
  render: (className: string) => React.ReactNode;
}

const ICON_ENTRIES: Record<string, IconEntry> = {
  react: {
    colorClass: "text-[#61DAFB]",
    render: (c) => <FaReact className={c} aria-hidden="true" />,
  },
  nextjs: {
    colorClass: "text-[#1a1a1a] dark:text-[#ececec]",
    render: (c) => <SiNextdotjs className={c} aria-hidden="true" />,
  },
  typescript: {
    colorClass: "text-[#3178C6]",
    render: (c) => <SiTypescript className={c} aria-hidden="true" />,
  },
  nodejs: {
    colorClass: "text-[#339933]",
    render: (c) => <SiNodedotjs className={c} aria-hidden="true" />,
  },
  mongodb: {
    colorClass: "text-[#47A248]",
    render: (c) => <SiMongodb className={c} aria-hidden="true" />,
  },
  javascript: {
    colorClass: "text-[#F7DF1E]",
    render: (c) => <SiJavascript className={c} aria-hidden="true" />,
  },
  prisma: {
    colorClass: "text-[#2D3748] dark:text-[#818CF8]",
    render: (c) => <SiPrisma className={c} aria-hidden="true" />,
  },
  bullmq: {
    colorClass: "text-[#FF4500]",
    render: (c) => <GiChargingBull className={c} aria-hidden="true" />,
  },
  redis: {
    colorClass: "text-[#DC382D]",
    render: (c) => <SiRedis className={c} aria-hidden="true" />,
  },
  docker: {
    colorClass: "text-[#2496ED]",
    render: (c) => <SiDocker className={c} aria-hidden="true" />,
  },
  tailwind: {
    colorClass: "text-[#06B6D4]",
    render: (c) => <SiTailwindcss className={c} aria-hidden="true" />,
  },
  aws: {
    colorClass: "text-[#FF9900]",
    render: (c) => <FaAws className={c} aria-hidden="true" />,
  },
  express: {
    colorClass: "text-[#1a1a1a] dark:text-[#ececec]",
    render: (c) => <SiExpress className={c} aria-hidden="true" />,
  },
  github: {
    colorClass: "text-[#1a1a1a] dark:text-[#ececec]",
    render: (c) => <SiGithub className={c} aria-hidden="true" />,
  },
  prometheus: {
    colorClass: "text-[#E6522C]",
    render: (c) => <SiPrometheus className={c} aria-hidden="true" />,
  },
  grafana: {
    colorClass: "text-[#F46800]",
    render: (c) => <SiGrafana className={c} aria-hidden="true" />,
  },
  postgresql: {
    colorClass: "text-[#4169E1]",
    render: (c) => <SiPostgresql className={c} aria-hidden="true" />,
  },
  kubernetes: {
    colorClass: "text-[#326CE5]",
    render: (c) => <SiKubernetes className={c} aria-hidden="true" />,
  },
  postman: {
    colorClass: "text-[#FF6C37]",
    render: (c) => <SiPostman className={c} aria-hidden="true" />,
  },
  sql: {
    colorClass: "text-[#00758F] dark:text-[#38BDF8]",
    render: (c) => (
      <svg
        className={c}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
      </svg>
    ),
  },
};

const TAG_ALIASES: Record<string, string> = {
  "next.js": "nextjs",
  "node.js": "nodejs",
  "express.js": "express",
  "tailwind css": "tailwind",
  tailwindcss: "tailwind",
  postgres: "postgresql",
  k8s: "kubernetes",
  js: "javascript",
  ts: "typescript",
};

export function normalizeSkillKey(tag: string): string {
  const lowered = tag.trim().toLowerCase();
  if (lowered in ICON_ENTRIES) return lowered;
  if (lowered in TAG_ALIASES) return TAG_ALIASES[lowered];
  return lowered.replace(/[\s.]/g, "");
}

const DISPLAY_NAMES: Record<string, string> = {
  react: "React",
  nextjs: "Next.js",
  typescript: "TypeScript",
  nodejs: "Node.js",
  mongodb: "MongoDB",
  javascript: "JavaScript",
  prisma: "Prisma",
  bullmq: "BullMQ",
  redis: "Redis",
  docker: "Docker",
  tailwind: "Tailwind CSS",
  aws: "AWS",
  express: "Express.js",
  github: "GitHub",
  prometheus: "Prometheus",
  grafana: "Grafana",
  postgresql: "PostgreSQL",
  kubernetes: "Kubernetes",
  postman: "Postman",
  sql: "SQL",
};

export function getSkillDisplayName(tag: string): string {
  const key = normalizeSkillKey(tag);
  return DISPLAY_NAMES[key] ?? tag;
}

export function getSkillIcon(
  tag: string,
  options?: { monochrome?: boolean; className?: string }
): React.ReactNode | null {
  const key = normalizeSkillKey(tag);
  const entry = ICON_ENTRIES[key];
  if (!entry) return null;

  const sizeClass = options?.className ?? "w-4 h-4";
  const colorClass = options?.monochrome
    ? "text-[var(--color-text-muted)]"
    : entry.colorClass;

  return entry.render(`${sizeClass} ${colorClass}`);
}
