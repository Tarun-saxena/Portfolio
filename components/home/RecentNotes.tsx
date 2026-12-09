import React from "react";
import Link from "next/link";
import { NOTES } from "@/content/notes";

export function RecentNotes() {
  const recent = NOTES.slice(0, 3);

  return (
    <section aria-labelledby="recent-notes-heading">
      <div className="flex items-baseline justify-between gap-4">
        <h2
          id="recent-notes-heading"
          className="text-[1rem] font-medium tracking-[-0.01em] text-[var(--color-text)]"
        >
          Recent Notes
        </h2>
        <Link
          href="/notes"
          className="text-[0.88rem] text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors shrink-0"
        >
          See all -&gt;
        </Link>
      </div>

      <ul className="mt-3 divide-y divide-[var(--color-border)]">
        {recent.map((note) => (
          <li key={note.slug}>
            <Link
              href={`/notes/${note.slug}`}
              className="group flex items-baseline justify-between gap-4 py-2.5"
            >
              <span className="text-[0.95rem] text-[var(--color-text-soft)] group-hover:text-[var(--color-text)] transition-colors truncate">
                {note.title}
              </span>
              <time
                dateTime={note.date}
                className="text-[0.82rem] font-mono text-[var(--color-text-muted)] tabular-nums shrink-0"
              >
                {note.date}
              </time>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default RecentNotes;
