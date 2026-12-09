import React from "react";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { LoadBalancerStage } from "@/components/stages/LoadBalancerStage";
import { CurrentlyCard } from "@/components/home/CurrentlyCard";
import { SkillsSection } from "@/components/home/SkillsSection";
import { RecentNotes } from "@/components/home/RecentNotes";
import { ExperimentsPreview } from "@/components/home/ExperimentsPreview";
import { SelectedWork } from "@/components/home/SelectedWork";
import GithubHeatmap from "@/components/GithubHeatmap";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Nav />

      <main className="editorial-container flex-1 space-y-14">
        <LoadBalancerStage />

        <section aria-labelledby="home-headline">
          <h1
            id="home-headline"
            className="text-[1.45rem] font-medium tracking-[-0.02em] leading-snug text-[var(--color-text)]"
          >
            Building backends that hold up in production
          </h1>

          <div className="mt-4 space-y-3 text-[0.96rem] leading-[1.65] text-[var(--color-text-soft)]">
            <p>
              I&apos;m Tarun Saxena, a 19-year-old fullstack, backend, and DevOps
              developer from Delhi. I learn by building production-style
              projects with Next.js, Node, PostgreSQL, Prisma, BullMQ, Redis,
              Turborepo, and AWS.
            </p>
            <p>
              Open to backend and fullstack roles in 2027 —{" "}
              <a
                href="https://cal.com/tarun-saxena/15min"
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-link"
              >
                book a call
              </a>{" "}
              or{" "}
              <a
                href="https://x.com/Tarun__Saxena"
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-link"
              >
                message me on X
              </a>
              .
            </p>
          </div>
        </section>

        <CurrentlyCard />
        <SkillsSection />
        <RecentNotes />
        <ExperimentsPreview />
        <SelectedWork />
        <div className="w-full min-w-0">
          <GithubHeatmap heading="GitHub" compactHeading />
        </div>
      </main>

      <Footer />
    </div>
  );
}
