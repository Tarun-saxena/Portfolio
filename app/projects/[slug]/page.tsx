import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiGithub } from "react-icons/si";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { ProjectStatusPill } from "@/components/projects/ProjectCard";
import { getProjects } from "@/lib/projects";
import { getSkillDisplayName, getSkillIcon } from "@/lib/skill-icons";

export const dynamic = "force-dynamic";

interface Params {
  slug: string;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const projects = await getProjects();
  const project = projects.find((p) => p.slug === slug) ?? null;
  if (!project) {
    return { title: "Project not found — Tarun Saxena" };
  }
  return {
    title: `${project.title} — Tarun Saxena`,
    description: project.description,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const projects = await getProjects();
  const project = projects.find((p) => p.slug === slug) ?? null;

  if (!project) {
    notFound();
  }

  const hasLinks = Boolean(
    project.githubUrl ||
      project.backendGithubUrl ||
      project.demoHref ||
      project.projectUrl
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />

      <main className="editorial-container flex-1 min-w-0">
        <article>
          <header className="space-y-4">
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 text-[length:var(--text-meta)] text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
            >
              <span aria-hidden="true">&larr;</span>
              <span>Projects</span>
            </Link>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-[length:var(--text-page-headline)] font-medium tracking-[-0.025em] leading-[1.25] text-[var(--color-text)]">
                {project.title}
              </h1>
              <ProjectStatusPill status={project.status} />
            </div>

            <p className="text-[length:var(--text-body)] leading-[1.65] text-[var(--color-text-soft)]">
              {project.description}
            </p>

            {hasLinks && (
              <div className="pt-1 flex flex-wrap items-center gap-2.5">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[var(--color-text)] text-[var(--color-bg)] text-[13px] font-medium hover:opacity-85 transition-opacity"
                  >
                    <SiGithub className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {project.backendGithubUrl
                        ? "Extension repo"
                        : "View on GitHub"}
                    </span>
                    <span aria-hidden="true">&#8599;</span>
                  </a>
                )}
                {project.backendGithubUrl && (
                  <a
                    href={project.backendGithubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-[#e2e2e2] dark:border-[#2e2e2e] text-[13px] font-medium text-[var(--color-text)] hover:border-[var(--color-text-muted)] transition-colors"
                  >
                    <SiGithub className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Backend repo</span>
                    <span aria-hidden="true">&#8599;</span>
                  </a>
                )}
                {project.demoHref && (
                  <Link
                    href={project.demoHref}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#e2e2e2] dark:border-[#2e2e2e] text-[13px] font-medium text-[var(--color-text)] hover:border-[var(--color-text-muted)] transition-colors"
                  >
                    <span>Interactive demo</span>
                    <span aria-hidden="true">&#8599;</span>
                  </Link>
                )}
                {!project.githubUrl && project.projectUrl && (
                  <a
                    href={project.projectUrl}
                    target={
                      project.projectUrl.startsWith("/") ? undefined : "_blank"
                    }
                    rel={
                      project.projectUrl.startsWith("/")
                        ? undefined
                        : "noopener noreferrer"
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--color-text)] text-[var(--color-bg)] text-[13px] font-medium hover:opacity-85 transition-opacity"
                  >
                    <span>Visit project</span>
                    <span aria-hidden="true">&#8599;</span>
                  </a>
                )}
              </div>
            )}
          </header>

          <div className="mt-8">
            {project.slug === "retry-storm-simulator" ? (
              <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden border border-[#ececec] dark:border-[#262626] bg-[#0f1115] dark:bg-white">
                <Image
                  src="/projects/retry-storm-chart-black.webp"
                  alt={project.title}
                  fill
                  priority
                  sizes="(max-width: 640px) 100vw, 640px"
                  className="object-contain p-2 dark:hidden"
                />
                <Image
                  src="/projects/retry-storm-chart-white.webp"
                  alt={project.title}
                  fill
                  priority
                  sizes="(max-width: 640px) 100vw, 640px"
                  className="hidden object-contain p-2 dark:block"
                />
              </div>
            ) : project.imageUrl ? (
              <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden border border-[#ececec] dark:border-[#262626] bg-[#f6f6f6] dark:bg-[#1a1a1a]">
                <Image
                  src={project.imageUrl}
                  alt={project.title}
                  fill
                  priority
                  sizes="(max-width: 640px) 100vw, 640px"
                  unoptimized={!project.imageUrl.startsWith("/")}
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="w-full aspect-[16/10] rounded-xl border border-[#ececec] dark:border-[#262626] bg-[#f6f6f6] dark:bg-[#1a1a1a] flex items-center justify-center px-6 text-center text-[0.9rem] font-mono text-[var(--color-text-muted)]">
                {project.title}
              </div>
            )}
          </div>

          <div className="mt-12 space-y-12">
            {project.overview && project.overview.length > 0 && (
              <section aria-labelledby="project-overview-heading">
                <h2 id="project-overview-heading" className="section-heading mb-4">
                  Overview
                </h2>
                <div className="space-y-3.5 text-[length:var(--text-body)] leading-[1.7] text-[var(--color-text-soft)]">
                  {project.overview.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </section>
            )}

            {project.architecture && project.architecture.length > 0 && (
              <section aria-labelledby="project-architecture-heading">
                <h2
                  id="project-architecture-heading"
                  className="section-heading mb-4"
                >
                  Architecture
                </h2>
                <dl className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
                  {project.architecture.map((part) => (
                    <div
                      key={part.label}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6"
                    >
                      <dt className="sm:w-48 shrink-0 font-mono text-[13px] font-medium text-[var(--color-text)]">
                        {part.label}
                      </dt>
                      <dd className="text-[13.5px] leading-[1.6] text-[var(--color-text-muted)]">
                        {part.detail}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {project.techStack.length > 0 && (
              <section aria-labelledby="project-stack-heading">
                <h2 id="project-stack-heading" className="section-heading mb-4">
                  Stack
                </h2>
                <ul className="flex flex-wrap gap-1.5">
                  {project.techStack.map((tech) => {
                    const icon = getSkillIcon(tech, { className: "w-3.5 h-3.5" });
                    return (
                      <li
                        key={tech}
                        className="inline-flex items-center gap-1.5 px-[10px] py-[5px] rounded-lg border border-[#efefef] dark:border-[#202020] bg-white dark:bg-[var(--color-card-soft)] text-[length:var(--text-meta)] leading-none text-[var(--color-text-soft)]"
                      >
                        {icon && (
                          <span className="shrink-0 flex items-center justify-center">
                            {icon}
                          </span>
                        )}
                        <span>{getSkillDisplayName(tech)}</span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
