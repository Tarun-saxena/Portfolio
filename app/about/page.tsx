import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { MergedPrs } from "@/components/home/MergedPrs";
import { AGE } from "@/content/config";

export const metadata: Metadata = {
  title: "About — Tarun Saxena",
  description: `${AGE}-year-old full-stack developer based in Delhi, India, focused on backend systems and DevOps.`,
};

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Nav />

      <main className="editorial-container flex-1 min-w-0 space-y-10">
        <div className="relative w-full h-[220px] overflow-hidden rounded-xl bg-[var(--color-card-soft)]">
          <Image
            src="/about-photo.webp"
            alt="Tarun Saxena"
            fill
            priority
            sizes="(min-width: 640px) 592px, 100vw"
            className="object-cover object-[50%_45%]"
          />
        </div>

        <section aria-labelledby="about-heading" className="space-y-6">
          <h1
            id="about-heading"
            className="text-[length:var(--text-page-headline)] font-medium tracking-[-0.025em] leading-[1.25] text-[var(--color-text)]"
          >
            About
          </h1>

          <div className="space-y-4 text-[length:var(--text-body)] leading-[1.7] text-[var(--color-text-soft)]">
            <p>
              I&apos;m a {AGE}-year-old full stack developer from Delhi, and I lean
              toward the backend and DevOps side. I care about how something runs
              in production just as much as how it works in code.
            </p>
            <p>
              Most of my work is in TypeScript, Next.js, Node.js and Express,
              with PostgreSQL, Prisma, BullMQ and Redis behind it, usually in a
              Turborepo monorepo. I deploy my own projects on AWS (EC2, Nginx,
              PM2), and I&apos;m learning Docker and Kubernetes to do it better.
            </p>
            <p>
              I learn by building things that feel real. Argus finds open source
              issues that fit your skills. The Retry Storm Simulator tests what
              happens to a queue when an API goes down. I&apos;ve also started
              contributing to open source, like Twenty CRM, to get better at
              reading other people&apos;s code.
            </p>
            <p>
              Right now I&apos;m in college, practicing DSA in C++, studying
              system design, and looking for a backend or full stack role.
            </p>
          </div>
        </section>

        <div className="mt-[72px] sm:mt-[96px]">
          <MergedPrs />
        </div>
      </main>

      <Footer />
    </div>
  );
}
