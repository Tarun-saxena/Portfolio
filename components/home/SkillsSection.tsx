import React from "react";
import { SectionHeader } from "@/components/SectionHeader";
import { SKILL_GROUPS, SKILLS } from "@/content/skills";
import { getSkillIcon } from "@/lib/skill-icons";

export function SkillsSection({ heading = "Skills" }: { heading?: string }) {
  return (
    <section aria-labelledby="skills-section-heading">
      <SectionHeader id="skills-section-heading" title={heading} />

      <div className="space-y-4">
        {SKILL_GROUPS.map((group) => {
          const items = SKILLS.filter((skill) => skill.group === group);
          return (
            <div
              key={group}
              className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4"
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--color-text-muted)] sm:w-[84px] shrink-0 sm:pt-[6px]">
                {group}
              </span>

              <ul className="flex flex-wrap gap-1.5 flex-1 min-w-0">
                {items.map((skill) => (
                  <li
                    key={skill.id}
                    className="inline-flex items-center gap-1.5 px-[10px] py-[5px] rounded-lg border border-[#efefef] dark:border-[#202020] hover:border-[#dcdcdc] dark:hover:border-[#333333] bg-white dark:bg-[var(--color-card-soft)] text-[length:var(--text-meta)] leading-none text-[var(--color-text-soft)] transition-colors"
                  >
                    <span className="shrink-0 flex items-center justify-center">
                      {getSkillIcon(skill.id, { className: "w-3.5 h-3.5" })}
                    </span>
                    <span>{skill.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
