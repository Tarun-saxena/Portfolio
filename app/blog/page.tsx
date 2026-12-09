import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { BlogStage } from "@/components/stages/BlogStage";
import { SHOW_BLOG } from "@/content/config";
import { POSTS } from "@/content/posts";

export const metadata: Metadata = {
  title: "Blog — Tarun Saxena",
  description:
    "Articles about backend engineering, DevOps and the things I'm learning while building.",
};

export default function BlogPage() {
  if (!SHOW_BLOG) {
    notFound();
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />

      <main className="editorial-container flex-1 space-y-10">
        <BlogStage titles={POSTS.slice(0, 8).map((p) => p.title)} />

        <section aria-labelledby="blog-heading" className="space-y-6">
          <div className="space-y-1.5">
            <h1
              id="blog-heading"
              className="text-[1.4rem] font-medium tracking-[-0.02em] text-[var(--color-text)]"
            >
              Blog
            </h1>
            <p className="text-[0.95rem] text-[var(--color-text-muted)]">
              Articles about backend engineering, DevOps and the things I&apos;m
              learning while building.
            </p>
          </div>

          {POSTS.length > 0 ? (
            <ul className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
              {POSTS.map((post) => (
                <li key={post.slug}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="group flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-6 py-3.5 transition-colors"
                  >
                    <span className="text-[0.98rem] text-[var(--color-text)] group-hover:underline decoration-[var(--color-underline-link)] group-hover:decoration-[var(--color-text)] underline-offset-[4px]">
                      {post.title}
                    </span>
                    <time
                      dateTime={post.date}
                      className="text-[0.85rem] text-[var(--color-text-muted)] shrink-0 tabular-nums"
                    >
                      {post.date}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[0.92rem] text-[var(--color-text-muted)]">
              New posts coming soon.
            </p>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
