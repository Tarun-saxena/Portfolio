import React from "react";
import { SectionHeader } from "@/components/SectionHeader";
import { getMergedPrs } from "@/lib/mergedPrs";

function splitRepo(fullRepo: string): { owner: string; name: string } {
  const idx = fullRepo.indexOf("/");
  if (idx === -1) return { owner: "", name: fullRepo };
  return {
    owner: fullRepo.slice(0, idx + 1),
    name: fullRepo.slice(idx + 1),
  };
}

export async function MergedPrs() {
  const prs = await getMergedPrs();

  if (prs.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="open-source-heading">
      <SectionHeader
        id="open-source-heading"
        title="Open Source"
        href="https://github.com/pulls?q=author%3ATarun-saxena+type%3Apr+is%3Amerged+-user%3ATarun-saxena"
        linkLabel="See all"
        external
      />

      <ul className="divide-y divide-[var(--color-border)]">
        {prs.map((pr) => {
          const { owner, name } = splitRepo(pr.repo);
          return (
            <li key={pr.id} className="py-3.5 first:pt-2 last:pb-1">
              <a
                href={pr.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block space-y-1.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="min-w-0 text-[0.95rem] tracking-[-0.01em] truncate">
                    {owner && (
                      <span className="text-[var(--color-text-muted)]">
                        {owner}
                      </span>
                    )}
                    <span className="font-medium text-[var(--color-text)]">
                      {name}
                    </span>
                    <span
                      aria-hidden="true"
                      className="ml-1 inline-block text-[0.82rem] text-[var(--color-text-muted)] transition-transform duration-150 group-hover:translate-x-[1px] group-hover:-translate-y-[1px]"
                    >
                      &#8599;
                    </span>
                  </span>

                  <div className="flex items-center gap-2.5 shrink-0">
                    {pr.formattedDate && (
                      <time
                        dateTime={pr.mergedAt}
                        className="hidden sm:inline font-mono text-[0.78rem] text-[var(--color-text-muted)] tabular-nums"
                      >
                        {pr.formattedDate}
                      </time>
                    )}
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[0.74rem] border border-violet-200 dark:border-violet-800/60 bg-violet-50/70 dark:bg-violet-950/30 text-violet-700 dark:text-violet-300">
                      <svg
                        viewBox="0 0 16 16"
                        className="w-3 h-3 fill-current"
                        aria-hidden="true"
                      >
                        <path d="M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218ZM4.25 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm8.5-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5 3.25a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z" />
                      </svg>
                      <span>Merged</span>
                    </span>
                  </div>
                </div>

                <p className="text-[0.9rem] leading-snug text-[var(--color-text-soft)] group-hover:text-[var(--color-text)] transition-colors">
                  {pr.title}
                </p>

                {pr.formattedDate && (
                  <time
                    dateTime={pr.mergedAt}
                    className="block sm:hidden font-mono text-[0.75rem] text-[var(--color-text-muted)] tabular-nums"
                  >
                    {pr.formattedDate}
                  </time>
                )}
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default MergedPrs;
