import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { SHOW_BLOG } from "@/content/config";
import { POSTS, getPostBySlug } from "@/content/posts";

interface Params {
  slug: string;
}

export function generateStaticParams(): Params[] {
  if (!SHOW_BLOG) return [];
  return POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  if (!SHOW_BLOG) {
    return { title: "Not found — Tarun Saxena" };
  }
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) {
    return { title: "Post not found — Tarun Saxena" };
  }
  return {
    title: `${post.title} — Tarun Saxena`,
    description: post.summary,
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<Params>;
}) {
  if (!SHOW_BLOG) {
    notFound();
  }

  const { slug } = await params;
  const index = POSTS.findIndex((p) => p.slug === slug);
  if (index === -1) {
    notFound();
  }

  const post = POSTS[index];
  const newerPost = index > 0 ? POSTS[index - 1] : null;
  const olderPost = index < POSTS.length - 1 ? POSTS[index + 1] : null;

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />

      <main className="editorial-container flex-1">
        <article className="space-y-8">
          <div className="space-y-4">
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-[0.9rem] text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
            >
              <span aria-hidden="true">&larr;</span>
              <span>Blog</span>
            </Link>

            <header className="space-y-2">
              <h1 className="text-[1.45rem] sm:text-[1.6rem] font-medium tracking-[-0.02em] leading-[1.3] text-[var(--color-text)]">
                {post.title}
              </h1>
              <p className="text-[0.85rem] text-[var(--color-text-muted)] tabular-nums">
                {post.date}
              </p>
            </header>
          </div>

          <p className="text-[0.98rem] leading-[1.7] text-[var(--color-text-muted)] border-l-2 border-[var(--color-border)] pl-4">
            {post.summary}
          </p>

          <div className="space-y-5 text-[0.98rem] leading-[1.75] text-[var(--color-text-soft)]">
            {post.body.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          {(newerPost || olderPost) && (
            <nav
              aria-label="Adjacent posts"
              className="pt-6 border-t border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[0.88rem]"
            >
              <div>
                {newerPost && (
                  <Link
                    href={`/blog/${newerPost.slug}`}
                    className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
                  >
                    &larr; {newerPost.title}
                  </Link>
                )}
              </div>
              <div className="sm:text-right">
                {olderPost && (
                  <Link
                    href={`/blog/${olderPost.slug}`}
                    className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
                  >
                    {olderPost.title} &rarr;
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
