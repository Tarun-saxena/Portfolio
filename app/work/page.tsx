import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { getProjects, type ProjectScreenshot } from "@/lib/projects";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Work — Tarun Saxena",
  description: "Selected backend, full-stack, and systems projects by Tarun Saxena.",
};

function ScreenshotTile({
  shot,
  projectTitle,
  slug,
}: {
  shot: ProjectScreenshot;
  projectTitle: string;
  slug: string;
}) {
  if (shot.kind === "image" && shot.imageUrl) {
    return (
      <Link
        href={`/work/${slug}`}
        className="group relative shrink-0 w-[250px] sm:w-[272px] aspect-[16/10] rounded-lg overflow-hidden bg-[var(--color-card-soft)] border border-[var(--color-border)] block"
      >
        <Image
          src={shot.imageUrl}
          alt={`${projectTitle} — ${shot.caption}`}
          fill
          sizes="272px"
          unoptimized={!shot.imageUrl.startsWith("/")}
          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </Link>
    );
  }

  if (shot.kind === "metrics") {
    return (
      <Link
        href={`/work/${slug}`}
        className="shrink-0 w-[250px] sm:w-[272px] aspect-[16/10] rounded-lg overflow-hidden bg-[var(--color-card-soft)] border border-[var(--color-border)] p-3.5 flex flex-col justify-between hover:border-[var(--color-underline-link)] transition-colors"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[0.78rem] font-medium text-[var(--color-text)] truncate">
            {shot.title}
          </span>
          <span className="text-[0.7rem] font-mono text-[var(--color-text-muted)] shrink-0">
            telemetry
          </span>
        </div>
        <svg
          viewBox="0 0 220 64"
          className="w-full h-16 text-[var(--color-text)]"
          aria-hidden="true"
        >
          <path
            d="M4 54 L28 50 L48 16 L66 44 L86 24 L106 46 L128 32 L152 48 L178 42 L216 52"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.75"
          />
          <path
            d="M4 56 L38 52 L74 47 L112 43 L150 45 L186 49 L216 53"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeDasharray="3 3"
            opacity="0.35"
          />
        </svg>
        <p className="text-[0.75rem] text-[var(--color-text-muted)] truncate">
          {shot.caption}
        </p>
      </Link>
    );
  }

  return (
    <Link
      href={`/work/${slug}`}
      className="shrink-0 w-[250px] sm:w-[272px] aspect-[16/10] rounded-lg overflow-hidden bg-[var(--color-card-soft)] border border-[var(--color-border)] p-3.5 flex flex-col justify-between hover:border-[var(--color-underline-link)] transition-colors"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[0.78rem] font-medium text-[var(--color-text)] truncate">
          {shot.title}
        </span>
        <span className="text-[0.7rem] font-mono text-[var(--color-text-muted)] shrink-0">
          flow
        </span>
      </div>
      <div className="flex items-center gap-1.5 text-[0.72rem] font-mono text-[var(--color-text-soft)]">
        <span className="px-2 py-1 rounded bg-[var(--color-bg)] border border-[var(--color-border)] truncate">
          ingest
        </span>
        <span className="text-[var(--color-text-subtle)]">&rarr;</span>
        <span className="px-2 py-1 rounded bg-[var(--color-bg)] border border-[var(--color-border)] truncate">
          queue
        </span>
        <span className="text-[var(--color-text-subtle)]">&rarr;</span>
        <span className="px-2 py-1 rounded bg-[var(--color-bg)] border border-[var(--color-border)] truncate">
          store
        </span>
      </div>
      <p className="text-[0.75rem] text-[var(--color-text-muted)] truncate">
        {shot.caption}
      </p>
    </Link>
  );
}

export default async function WorkPage() {
  const projects = await getProjects();

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />

      <main className="editorial-container flex-1 min-w-0 space-y-10">
        <header className="space-y-1.5">
          <h1 className="text-[1.4rem] font-medium tracking-[-0.02em] text-[var(--color-text)]">
            Work
          </h1>
          <p className="text-[0.95rem] text-[var(--color-text-muted)]">
            Production-style systems, developer tools, and backend experiments.
          </p>
        </header>

        <section aria-label="Project timeline" className="space-y-12">
          {projects.map((project) => (
            <article key={project.slug} className="min-w-0 space-y-3">
              <div className="flex items-baseline justify-between gap-4">
                <Link
                  href={`/work/${project.slug}`}
                  className="group inline-flex items-baseline gap-2 min-w-0"
                >
                  <span className="text-[0.9rem] text-[var(--color-text-muted)] tabular-nums shrink-0">
                    {project.year}
                  </span>
                  <span className="text-[var(--color-text-subtle)] shrink-0" aria-hidden="true">
                    &middot;
                  </span>
                  <h2 className="text-[1.05rem] font-medium text-[var(--color-text)] group-hover:underline decoration-[var(--color-underline-link)] group-hover:decoration-[var(--color-text)] underline-offset-[4px] truncate">
                    {project.title}
                  </h2>
                </Link>

                <Link
                  href={`/work/${project.slug}`}
                  className="text-[0.82rem] text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors shrink-0"
                >
                  Read more &rarr;
                </Link>
              </div>

              <p className="text-[0.95rem] text-[var(--color-text-soft)] leading-[1.6] line-clamp-2">
                {project.description}
              </p>

              {project.screenshots.length > 0 && (
                <div className="w-full min-w-0 overflow-x-auto flex gap-3 pt-1 pb-2">
                  {project.screenshots.map((shot, idx) => (
                    <ScreenshotTile
                      key={`${project.slug}-${idx}`}
                      shot={shot}
                      projectTitle={project.title}
                      slug={project.slug}
                    />
                  ))}
                </div>
              )}
            </article>
          ))}
        </section>
      </main>

      <Footer />
    </div>
  );
}
