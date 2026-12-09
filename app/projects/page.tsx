import React from "react";
import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { getProjects } from "@/lib/projects";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projects — Tarun Saxena",
  description:
    "Things I've built to learn how real systems work. Some are live, some are open source, some are still in progress.",
};

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />

      <main className="editorial-container flex-1 min-w-0 space-y-8">
        <header className="space-y-1.5">
          <h1 className="text-[length:var(--text-page-headline)] font-medium tracking-[-0.025em] leading-[1.25] text-[var(--color-text)]">
            Projects
          </h1>
          <p className="text-[length:var(--text-body)] text-[var(--color-text-muted)] leading-[1.6]">
            Things I&apos;ve built to learn how real systems work. Some are
            live, some are open source, some are still in progress.
          </p>
        </header>

        <section
          aria-label="Projects grid"
          className="grid grid-cols-1 min-[560px]:grid-cols-2 gap-x-5 gap-y-8"
        >
          {projects.map((project, idx) => (
            <ProjectCard
              key={project.slug}
              project={project}
              priority={idx < 2}
            />
          ))}
        </section>
      </main>

      <Footer />
    </div>
  );
}
