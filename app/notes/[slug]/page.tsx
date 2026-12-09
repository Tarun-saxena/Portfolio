import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { NOTES, getNoteBySlug } from "@/content/notes";

interface Params {
  slug: string;
}

export function generateStaticParams(): Params[] {
  return NOTES.map((note) => ({ slug: note.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const note = getNoteBySlug(slug);
  if (!note) {
    return { title: "Note not found — Tarun Saxena" };
  }
  return {
    title: `${note.title} — Tarun Saxena`,
    description: note.summary,
  };
}

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const index = NOTES.findIndex((n) => n.slug === slug);
  if (index === -1) {
    notFound();
  }

  const note = NOTES[index];
  const newerNote = index > 0 ? NOTES[index - 1] : null;
  const olderNote = index < NOTES.length - 1 ? NOTES[index + 1] : null;

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />

      <main className="editorial-container flex-1">
        <article className="space-y-8">
          <div className="space-y-4">
            <Link
              href="/notes"
              className="inline-flex items-center gap-1.5 text-[0.9rem] text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
            >
              <span aria-hidden="true">&larr;</span>
              <span>Notes</span>
            </Link>

            <header className="space-y-2">
              <h1 className="text-[1.45rem] sm:text-[1.6rem] font-medium tracking-[-0.02em] leading-[1.3] text-[var(--color-text)]">
                {note.title}
              </h1>
              <p className="text-[0.85rem] text-[var(--color-text-muted)] tabular-nums">
                {note.date}
              </p>
            </header>
          </div>

          <p className="text-[0.98rem] leading-[1.7] text-[var(--color-text-muted)] border-l-2 border-[var(--color-border)] pl-4">
            {note.summary}
          </p>

          <div className="space-y-5 text-[0.98rem] leading-[1.75] text-[var(--color-text-soft)]">
            {note.body.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          {(newerNote || olderNote) && (
            <nav
              aria-label="Adjacent notes"
              className="pt-6 border-t border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[0.88rem]"
            >
              <div>
                {newerNote && (
                  <Link
                    href={`/notes/${newerNote.slug}`}
                    className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
                  >
                    &larr; {newerNote.title}
                  </Link>
                )}
              </div>
              <div className="sm:text-right">
                {olderNote && (
                  <Link
                    href={`/notes/${olderNote.slug}`}
                    className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
                  >
                    {olderNote.title} &rarr;
                  </Link>
                )}
              </div>
            </nav>
          )}
        </article>
      </main>

      <Footer />
    </div>
  );
}
