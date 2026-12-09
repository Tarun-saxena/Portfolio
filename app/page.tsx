import React from "react";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { FrogPondStage } from "@/components/stages/FrogPondStage";
import { SkillsSection } from "@/components/home/SkillsSection";
import { LatestPosts } from "@/components/home/LatestPosts";
import { ProjectsSection } from "@/components/home/ProjectsSection";
import { MergedPrs } from "@/components/home/MergedPrs";
import { SocialLinks } from "@/components/home/SocialLinks";
import GithubHeatmap from "@/components/GithubHeatmap";
import { AGE } from "@/content/config";
import { getProjects } from "@/lib/projects";

export default async function Home() {
  const allProjects = await getProjects();
  const argus = allProjects.find((p) => p.slug === "argus");
  const retryStorm = allProjects.find(
    (p) => p.slug === "retry-storm-simulator"
  );
  const homeProjects =
    argus && retryStorm ? [argus, retryStorm] : allProjects.slice(0, 2);

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />

      <main className="editorial-container flex-1">
        <div className="mb-14">
          <FrogPondStage />
        </div>

        <section aria-labelledby="home-headline">
          <h1
            id="home-headline"
            className="text-[length:var(--text-page-headline)] font-medium tracking-[-0.025em] leading-[1.25] text-[var(--color-text)]"
          >
            Building fullstack apps and the systems behind them
          </h1>

          <div className="mt-4 space-y-3 text-[length:var(--text-body)] leading-[1.65] text-[var(--color-text-soft)]">
            <p>
              Hi, I&apos;m Tarun, a {AGE}-year-old backend-leaning full stack
              developer from Delhi. I like the part of software that starts after
              &ldquo;it works on my machine&rdquo;: queues, retries, caching,
              deployments, and what happens when things go wrong. Most of what I
              know, I learned by building things like Argus and then fixing
              whatever broke.
            </p>
            <p>
              I&apos;m still in college and looking for fullstack and DevOps
              roles. If you&apos;re hiring, or you just want to talk about
              systems, you can{" "}
              <a
                href="https://cal.com/tarun-saxena/15min"
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-link"
              >
                book a quick call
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

          <SocialLinks />
        </section>

        <div className="mt-[72px] flex flex-col gap-[72px] sm:gap-[96px]">
          <SkillsSection />
          <LatestPosts />
          <ProjectsSection projects={homeProjects} />
          <MergedPrs />
          <div className="w-full min-w-0">
            <GithubHeatmap heading="Contribution" />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
