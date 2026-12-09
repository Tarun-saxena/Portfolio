"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

interface ProjectPreview {
  id: number;
  title: string;
  slug: string;
  description: string;
  status: string;
  imageUrl?: string | null;
}

const FALLBACK_PROJECTS: ProjectPreview[] = [
  {
    id: 1,
    title: "Argus",
    slug: "argus",
    description:
      "Continuously scans GitHub repositories and matches open-source issues to your skills using Gemini AI.",
    status: "live",
    imageUrl: "/argus-preview.png",
  },
  {
    id: 2,
    title: "DraftlyAi",
    slug: "draftly-ai",
    description:
      "Manifest V3 Chrome extension that detects active comment boxes and drafts contextual replies.",
    status: "live",
    imageUrl: "/draftlyai-preview.png",
  },
];

export function SelectedWork() {
  const [projects, setProjects] = useState<ProjectPreview[]>(FALLBACK_PROJECTS);

  useEffect(() => {
    let active = true;

    async function loadProjects() {
      try {
        const res = await fetch("/api/projects");
        if (!res.ok) return;
        const data: unknown = await res.json();
        if (active && Array.isArray(data) && data.length > 0) {
          setProjects((data as ProjectPreview[]).slice(0, 2));
        }
      } catch {
        // Keep fallback projects when API/DB is unavailable
      }
    }

    loadProjects();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section aria-labelledby="selected-work-heading">
      <div className="flex items-baseline justify-between gap-4">
        <h2
          id="selected-work-heading"
          className="text-[1rem] font-medium tracking-[-0.01em] text-[var(--color-text)]"
        >
          Selected Work
        </h2>
        <Link
          href="/work"
          className="text-[0.88rem] text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors shrink-0"
        >
          See all -&gt;
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-5">
        {projects.map((project) => (
          <Link
            key={project.slug}
            href={`/work/${project.slug}`}
            className="group block"
          >
            <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-[var(--color-frame-fill)]">
              {project.imageUrl ? (
                <Image
                  src={project.imageUrl}
                  alt={project.title}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 100vw, 300px"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[0.8rem] font-mono text-[var(--color-text-muted)]">
                  {project.title}
                </div>
              )}
            </div>
            <h3 className="mt-2.5 text-[0.95rem] font-medium text-[var(--color-text)] group-hover:underline decoration-[var(--color-underline-link)] underline-offset-4">
              {project.title}
            </h3>
            <p className="mt-0.5 text-[0.85rem] text-[var(--color-text-muted)] leading-snug line-clamp-2">
              {project.description}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default SelectedWork;
