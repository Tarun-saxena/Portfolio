import React from "react";
import Image from "next/image";
import Link from "next/link";
import type { ProjectStatus } from "@/lib/project-status";
import { getSkillIcon } from "@/lib/skill-icons";

export interface ProjectCardData {
  slug: string;
  title: string;
  description: string;
  status: ProjectStatus;
  imageUrl?: string | null;
  techStack?: string[];
}

const STATUS_META: Record<
  ProjectStatus,
  { label: string; textClass: string }
> = {
  live: {
    label: "Live",
    textClass: "text-emerald-600 dark:text-emerald-400",
  },
  building: {
    label: "Building",
    textClass: "text-amber-600 dark:text-amber-400",
  },
  "open-source": {
    label: "Open source",
    textClass: "text-[#5c5c5c] dark:text-[#a3a3a3]",
  },
};

export function ProjectStatusPill({ status }: { status: ProjectStatus }) {
  const meta = STATUS_META[status] ?? STATUS_META.building;
  return (
    <span
      className={`text-[12px] font-medium leading-none shrink-0 ${meta.textClass}`}
    >
      {meta.label}
    </span>
  );
}

export function ProjectCard({
  project,
  priority = false,
}: {
  project: ProjectCardData;
  priority?: boolean;
}) {
  const isRetryStorm = project.slug === "retry-storm-simulator";
  const icons = (project.techStack ?? [])
    .map((tag) => ({
      tag,
      icon: getSkillIcon(tag, { monochrome: true, className: "w-4 h-4" }),
    }))
    .filter((item): item is { tag: string; icon: React.ReactNode } =>
      Boolean(item.icon)
    )
    .slice(0, 5);

  return (
    <article className="group relative flex flex-col rounded-2xl border border-[#ececec] dark:border-[#262626] hover:border-[#d0d0d0] dark:hover:border-[#3a3a3a] p-3.5 transition-[transform,border-color] duration-150 ease-out hover:-translate-y-[2px] motion-reduce:transition-none motion-reduce:hover:translate-y-0 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-[var(--color-text)]">
      <div
        className={`relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-[#ececec] dark:border-[#262626] group-hover:border-[#d0d0d0] dark:group-hover:border-[#3a3a3a] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors duration-150 ${
          isRetryStorm
            ? "bg-[#0f1115] dark:bg-white"
            : "bg-[#f6f6f6] dark:bg-[#1a1a1a]"
        }`}
      >
        {isRetryStorm ? (
          <>
            <Image
              src="/projects/retry-storm-chart-black.webp"
              alt={project.title}
              fill
              priority={priority}
              sizes="(min-width: 640px) 360px, 100vw"
              className="object-contain p-1.5 dark:hidden"
            />
            <Image
              src="/projects/retry-storm-chart-white.webp"
              alt={project.title}
              fill
              priority={priority}
              sizes="(min-width: 640px) 360px, 100vw"
              className="hidden object-contain p-1.5 dark:block"
            />
          </>
        ) : project.imageUrl ? (
          <Image
            src={project.imageUrl}
            alt={project.title}
            fill
            priority={priority}
            unoptimized={!project.imageUrl.startsWith("/")}
            sizes="(min-width: 640px) 360px, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center px-4 text-center text-[13px] font-mono text-[var(--color-text-muted)]">
            {project.title}
          </div>
        )}
      </div>

      <div className="mt-[14px] flex items-center justify-between gap-2.5">
        <h3 className="text-[length:var(--text-card-title)] font-semibold leading-snug text-[var(--color-text)] truncate">
          {project.title}
        </h3>
        <ProjectStatusPill status={project.status} />
      </div>

      <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#6b6b6b] dark:text-[#979797] line-clamp-3">
        {project.description}
      </p>

      <div className="mt-auto pt-3 flex items-center justify-between gap-3">
        <div
          className="flex items-center gap-2 min-h-4"
          aria-label={
            icons.length > 0
              ? `Tech stack: ${icons.map((i) => i.tag).join(", ")}`
              : undefined
          }
        >
          {icons.map((item) => (
            <span
              key={item.tag}
              title={item.tag}
              className="inline-flex items-center justify-center"
            >
              {item.icon}
            </span>
          ))}
        </div>

        <Link
          href={`/projects/${project.slug}`}
          className="text-[13px] text-[var(--color-text-muted)] group-hover:text-[var(--color-text)] group-hover:underline decoration-[var(--color-underline-link)] underline-offset-4 transition-colors shrink-0 after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
        >
          View Project <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </article>
  );
}
