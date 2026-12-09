import React from "react";
import Link from "next/link";
import { SectionHeader } from "@/components/SectionHeader";
import { SHOW_BLOG } from "@/content/config";
import { POSTS } from "@/content/posts";

export function LatestPosts() {
  if (!SHOW_BLOG || POSTS.length === 0) {
    return null;
  }

  const recent = POSTS.slice(0, 3);

  return (
    <section aria-labelledby="latest-posts-heading">
      <SectionHeader
        id="latest-posts-heading"
        title="Latest posts"
        href="/blog"
        linkLabel="See all"
      />

      <ul className="divide-y divide-[var(--color-border)]">
        {recent.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/blog/${post.slug}`}
              className="group flex items-baseline justify-between gap-4 py-2.5"
            >
              <span className="text-[0.95rem] text-[var(--color-text-soft)] group-hover:text-[var(--color-text)] transition-colors truncate">
                {post.title}
              </span>
              <time
                dateTime={post.date}
                className="text-[0.82rem] font-mono text-[var(--color-text-muted)] tabular-nums shrink-0"
              >
                {post.date}
              </time>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default LatestPosts;
