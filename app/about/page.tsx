import React from "react";
import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import GithubHeatmap from "@/components/GithubHeatmap";

export const metadata: Metadata = {
  title: "About — Tarun Saxena",
  description:
    "19-year-old full-stack developer based in Delhi, India, focused on backend systems and DevOps.",
};

const SKILL_GROUPS = [
  {
    label: "Backend & Queues",
    items: "Node.js, Express.js, BullMQ, Redis, REST APIs, Webhooks",
  },
  {
    label: "Data & ORM",
    items: "PostgreSQL, Prisma, MongoDB, SQL",
  },
  {
    label: "Frontend & Monorepo",
    items: "TypeScript, JavaScript, Next.js, React, Tailwind CSS, Turborepo",
  },
  {
    label: "Infra & Observability",
    items: "AWS (EC2), Nginx, PM2, Docker, Kubernetes, Prometheus, Grafana, GitHub",
  },
];

const SOCIAL_LINKS = [
  { label: "GitHub", href: "https://github.com/Tarun-saxena", external: true },
  { label: "X", href: "https://x.com/Tarun__Saxena", external: true },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/tarun-saxena-aa46a523a/",
    external: true,
  },
  { label: "Cal.com", href: "https://cal.com/tarun-saxena/15min", external: true },
  { label: "Email", href: "mailto:tarunsaxena1712@gmail.com", external: false },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Nav />

      <main className="editorial-container flex-1 min-w-0 space-y-12">
        <section aria-labelledby="about-heading" className="space-y-6">
          <h1
            id="about-heading"
            className="text-[1.4rem] font-medium tracking-[-0.02em] text-[var(--color-text)]"
          >
            About
          </h1>

          <div className="space-y-4 text-[0.98rem] leading-[1.7] text-[var(--color-text-soft)]">
            <p>
              I&apos;m a 19-year-old full-stack developer based in Delhi, India, with a
              strong lean toward backend systems and DevOps &mdash; I care as much about
              how something runs in production as how it works in code.
            </p>
            <p>
              My core stack centers around TypeScript, Next.js, Node.js/Express,
              PostgreSQL, Prisma, BullMQ, and Redis, typically structured as Turborepo
              monorepos. I&apos;m building hands-on experience with AWS (EC2, Nginx,
              PM2) and general DevOps workflows &mdash; managing deployments, process
              orchestration, and production infrastructure basics.
            </p>
            <p>
              Currently a student, I prioritize learning by building real,
              production-style projects rather than toy applications.
            </p>
          </div>

          <blockquote className="rounded-xl bg-[var(--color-card-soft)] px-5 py-4 space-y-1">
            <p className="text-[0.75rem] font-mono uppercase tracking-wider text-[var(--color-text-muted)]">
              Engineering principle
            </p>
            <p className="text-[0.98rem] italic text-[var(--color-text)]">
              &ldquo;Ship it end-to-end. Then make it better.&rdquo;
            </p>
          </blockquote>
        </section>

        <section aria-labelledby="skills-heading" className="space-y-4">
          <h2
            id="skills-heading"
            className="text-[1.08rem] font-medium text-[var(--color-text)]"
          >
            Stack
          </h2>
          <dl className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.label}
                className="py-3 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6"
              >
                <dt className="w-40 shrink-0 text-[0.85rem] text-[var(--color-text-muted)]">
                  {group.label}
                </dt>
                <dd className="text-[0.92rem] text-[var(--color-text-soft)] leading-relaxed">
                  {group.items}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-label="GitHub contributions" className="w-full min-w-0">
          <GithubHeatmap />
        </section>

        <section aria-labelledby="elsewhere-heading" className="space-y-3">
          <h2
            id="elsewhere-heading"
            className="text-[1.08rem] font-medium text-[var(--color-text)]"
          >
            Elsewhere
          </h2>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.95rem]">
            {SOCIAL_LINKS.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  className="editorial-link"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <Footer />
    </div>
  );
}
