import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { getProjectBySlug } from "@/lib/projects";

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
  const project = await getProjectBySlug(slug);
  if (!project) {
    return { title: "Project not found — Tarun Saxena" };
  }
  return {
    title: `${project.title} — Tarun Saxena`,
    description: project.description,
  };
}

function formatStatus(status: string): string {
  if (status === "live") return "Live";
  if (status === "building") return "Building";
  if (status === "not_started") return "Planned";
  return status;
}

export default async function WorkDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />

      <main className="editorial-container flex-1 min-w-0">
        <article className="space-y-8">
          <div className="space-y-4">
            <Link
              href="/work"
              className="inline-flex items-center gap-1.5 text-[0.9rem] text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
            >
              <span aria-hidden="true">&larr;</span>
              <span>Work</span>
            </Link>

            <header className="space-y-2">
              <div className="flex items-center gap-2 text-[0.85rem] text-[var(--color-text-muted)] tabular-nums">
                <span>{project.year}</span>
                <span aria-hidden="true">&middot;</span>
                <span>{formatStatus(project.status)}</span>
              </div>
              <h1 className="text-[1.45rem] sm:text-[1.6rem] font-medium tracking-[-0.02em] leading-[1.3] text-[var(--color-text)]">
                {project.title}
              </h1>
            </header>
          </div>

          <p className="text-[0.98rem] leading-[1.7] text-[var(--color-text-soft)]">
            {project.description}
          </p>

          {(project.githubUrl || project.backendGithubUrl || project.demoHref || project.projectUrl) && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.9rem]">
              {project.demoHref && (
                <Link href={project.demoHref} className="editorial-link">
                  Open interactive demo
                </Link>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link"
                >
                  {project.backendGithubUrl ? "Extension repo" : "GitHub repository"}
                </a>
              )}
              {project.backendGithubUrl && (
                <a
                  href={project.backendGithubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link"
                >
                  Backend repo
                </a>
              )}
              {!project.githubUrl && project.projectUrl && (
                <a
                  href={project.projectUrl}
                  target={project.projectUrl.startsWith("/") ? undefined : "_blank"}
                  rel={project.projectUrl.startsWith("/") ? undefined : "noopener noreferrer"}
                  className="editorial-link"
                >
                  Visit project
                </a>
              )}
            </div>
          )}

          {project.imageUrl && (
            <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-[var(--color-card-soft)] border border-[var(--color-border)]">
              <Image
                src={project.imageUrl}
                alt={project.title}
                fill
                sizes="(max-width: 640px) 100vw, 640px"
                unoptimized={!project.imageUrl.startsWith("/")}
                className="object-cover"
              />
            </div>
          )}

          {project.overview && project.overview.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-[1.05rem] font-medium text-[var(--color-text)]">
                Overview
              </h2>
              <div className="space-y-3 text-[0.96rem] leading-[1.7] text-[var(--color-text-soft)]">
                {project.overview.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </section>
          )}

          {project.architecture && project.architecture.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-[1.05rem] font-medium text-[var(--color-text)]">
                Architecture
              </h2>
              <div className="grid grid-cols-1 gap-3">
                {project.architecture.map((part) => (
                  <div
                    key={part.label}
                    className="rounded-xl bg-[var(--color-card-soft)] p-4 space-y-1"
                  >
                    <h3 className="text-[0.88rem] font-mono font-medium text-[var(--color-text)]">
                      {part.label}
                    </h3>
                    <p className="text-[0.9rem] leading-[1.6] text-[var(--color-text-muted)]">
                      {part.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {project.techStack.length > 0 && (
            <section className="pt-6 border-t border-[var(--color-border)] space-y-3">
              <h2 className="text-[0.82rem] font-mono uppercase tracking-wider text-[var(--color-text-muted)]">
                Stack
              </h2>
              <ul className="flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <li
                    key={tech}
                    className="px-2.5 py-1 rounded-md bg-[var(--color-card-soft)] text-[0.82rem] text-[var(--color-text-soft)] font-mono"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>
      </main>

      <Footer />
    </div>
  );
}
