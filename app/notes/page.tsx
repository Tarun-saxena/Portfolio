import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { NotesStage } from "@/components/stages/NotesStage";
import { NOTES } from "@/content/notes";

export const metadata: Metadata = {
  title: "Notes — Tarun Saxena",
  description: "Field notes on backend systems, queues, databases, and DevOps.",
};

export default function NotesPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Nav />

      <main className="editorial-container flex-1 space-y-10">
        <NotesStage titles={NOTES.slice(0, 8).map((n) => n.title)} />

        <section aria-labelledby="notes-heading" className="space-y-6">
          <div className="space-y-1.5">
            <h1
              id="notes-heading"
              className="text-[1.4rem] font-medium tracking-[-0.02em] text-[var(--color-text)]"
            >
              Notes
            </h1>
            <p className="text-[0.95rem] text-[var(--color-text-muted)]">
              Short engineering notes on backend systems, queues, and production infrastructure.
            </p>
          </div>

          <ul className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
            {NOTES.map((note) => (
              <li key={note.slug}>
                <Link
                  href={`/notes/${note.slug}`}
                  className="group flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-6 py-3.5 transition-colors"
                >
                  <span className="text-[0.98rem] text-[var(--color-text)] group-hover:underline decoration-[var(--color-underline-link)] group-hover:decoration-[var(--color-text)] underline-offset-[4px]">
                    {note.title}
                  </span>
                  <time
                    dateTime={note.date}
                    className="text-[0.85rem] text-[var(--color-text-muted)] shrink-0 tabular-nums"
                  >
                    {note.date}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <Footer />
    </div>
  );
}
