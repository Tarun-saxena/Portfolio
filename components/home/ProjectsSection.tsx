import React from "react";
import { SectionHeader } from "@/components/SectionHeader";
import {
  ProjectCard,
  type ProjectCardData,
} from "@/components/projects/ProjectCard";

export function ProjectsSection({
  projects,
}: {
  projects: ProjectCardData[];
}) {
  const visible = projects.slice(0, 2);

  return (
    <section aria-labelledby="projects-heading">
      <SectionHeader
        id="projects-heading"
        title="Projects"
        href="/projects"
        linkLabel="See all"
      />

      <div className="grid grid-cols-1 min-[560px]:grid-cols-2 gap-x-5 gap-y-8">
        {visible.map((project) => (
          <ProjectCard key={project.slug} project={project} priority />
        ))}
      </div>
    </section>
  );
}

export default ProjectsSection;
