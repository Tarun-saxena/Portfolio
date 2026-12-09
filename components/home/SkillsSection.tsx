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
import { SKILLS } from "@/content/skills";

const SKILL_ICONS: Record<string, React.ReactNode> = {
  react: <FaReact className="w-4 h-4 text-[#61DAFB]" aria-hidden="true" />,
  nextjs: (
    <SiNextdotjs
      className="w-4 h-4 text-[#1a1a1a] dark:text-[#ececec]"
      aria-hidden="true"
    />
  ),
  typescript: (
    <SiTypescript className="w-4 h-4 text-[#3178C6]" aria-hidden="true" />
  ),
  nodejs: <SiNodedotjs className="w-4 h-4 text-[#339933]" aria-hidden="true" />,
  mongodb: <SiMongodb className="w-4 h-4 text-[#47A248]" aria-hidden="true" />,
  javascript: (
    <SiJavascript className="w-4 h-4 text-[#F7DF1E]" aria-hidden="true" />
  ),
  prisma: (
    <SiPrisma
      className="w-4 h-4 text-[#2D3748] dark:text-[#818CF8]"
      aria-hidden="true"
    />
  ),
  bullmq: (
    <GiChargingBull className="w-4 h-4 text-[#FF4500]" aria-hidden="true" />
  ),
  redis: <SiRedis className="w-4 h-4 text-[#DC382D]" aria-hidden="true" />,
  docker: <SiDocker className="w-4 h-4 text-[#2496ED]" aria-hidden="true" />,
  tailwind: (
    <SiTailwindcss className="w-4 h-4 text-[#06B6D4]" aria-hidden="true" />
  ),
  aws: <FaAws className="w-4 h-4 text-[#FF9900]" aria-hidden="true" />,
  express: (
    <SiExpress
      className="w-4 h-4 text-[#1a1a1a] dark:text-[#ececec]"
      aria-hidden="true"
    />
  ),
  github: (
    <SiGithub
      className="w-4 h-4 text-[#1a1a1a] dark:text-[#ececec]"
      aria-hidden="true"
    />
  ),
  prometheus: (
    <SiPrometheus className="w-4 h-4 text-[#E6522C]" aria-hidden="true" />
  ),
  grafana: <SiGrafana className="w-4 h-4 text-[#F46800]" aria-hidden="true" />,
  postgresql: (
    <SiPostgresql className="w-4 h-4 text-[#4169E1]" aria-hidden="true" />
  ),
  kubernetes: (
    <SiKubernetes className="w-4 h-4 text-[#326CE5]" aria-hidden="true" />
  ),
  postman: <SiPostman className="w-4 h-4 text-[#FF6C37]" aria-hidden="true" />,
  sql: (
    <svg
      className="w-4 h-4 text-[#00758F] dark:text-[#38BDF8]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
    </svg>
  ),
};

export function SkillsSection({ heading = "Skills" }: { heading?: string }) {
  return (
    <section aria-labelledby="skills-section-heading" className="space-y-3">
      <h2
        id="skills-section-heading"
        className="text-[1rem] font-medium tracking-[-0.01em] text-[var(--color-text)]"
      >
        {heading}
      </h2>

      <ul className="flex flex-wrap gap-2">
        {SKILLS.map((skill) => (
          <li
            key={skill.id}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--color-border)] hover:border-[var(--color-text-muted)] bg-white dark:bg-[var(--color-card-soft)] text-[13px] leading-none text-[var(--color-text)] transition-colors"
          >
            <span className="shrink-0 flex items-center justify-center">
              {SKILL_ICONS[skill.id]}
            </span>
            <span>{skill.name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
