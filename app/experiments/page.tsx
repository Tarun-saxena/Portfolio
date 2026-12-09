import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { QueueJamStage } from "@/components/stages/QueueJamStage";
import { LoadBalancerStage } from "@/components/stages/LoadBalancerStage";
import { RetryStormDemo } from "@/components/experiments/RetryStormDemo";
import { EXPERIMENTS, type ExperimentKind } from "@/content/experiments";

export const metadata: Metadata = {
  title: "Experiments — Tarun Saxena",
  description:
    "Small interactive playgrounds for queues, routing algorithms, and retry storms.",
};

function ExperimentGlyph({ kind }: { kind: ExperimentKind }) {
  if (kind === "retry-storm") {
    return (
      <svg
        viewBox="0 0 180 68"
        className="w-[160px] h-auto text-[var(--color-text)]"
        fill="none"
        aria-hidden="true"
      >
        <line
          x1="12"
          y1="52"
          x2="168"
          y2="52"
          stroke="var(--color-border)"
          strokeWidth="1"
        />
        <line
          x1="12"
          y1="38"
          x2="168"
          y2="38"
          stroke="var(--color-text-subtle)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <path
          d="M14 50 L30 50 L36 16 L42 50 L64 50 L70 22 L76 50 L108 50 L114 31 L120 50 L166 50"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="36" cy="16" r="2.5" fill="#d97706" />
      </svg>
    );
  }

  if (kind === "load-balancer") {
    return (
      <svg
        viewBox="0 0 180 68"
        className="w-[160px] h-auto text-[var(--color-text)]"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="32" cy="34" r="4.5" fill="currentColor" />
        <path
          d="M38 34 L126 14 M38 34 L126 27 M38 34 L126 41 M38 34 L126 54"
          stroke="var(--color-text-subtle)"
          strokeWidth="1"
        />
        <circle cx="132" cy="14" r="3.5" fill="currentColor" opacity="0.85" />
        <circle cx="132" cy="27" r="3.5" fill="currentColor" opacity="0.85" />
        <circle cx="132" cy="41" r="3.5" fill="#d97706" />
        <circle cx="132" cy="54" r="3.5" fill="currentColor" opacity="0.85" />
        <rect
          x="142"
          y="12"
          width="18"
          height="4"
          rx="2"
          fill="currentColor"
          opacity="0.25"
        />
        <rect
          x="142"
          y="25"
          width="24"
          height="4"
          rx="2"
          fill="currentColor"
          opacity="0.25"
        />
        <rect x="142" y="39" width="12" height="4" rx="2" fill="#d97706" opacity="0.45" />
        <rect
          x="142"
          y="52"
          width="20"
          height="4"
          rx="2"
          fill="currentColor"
          opacity="0.25"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 180 68"
      className="w-[160px] h-auto text-[var(--color-text)]"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="24" cy="34" r="2.5" fill="currentColor" opacity="0.4" />
      <circle cx="38" cy="34" r="2.5" fill="currentColor" opacity="0.6" />
      <circle cx="52" cy="34" r="2.5" fill="currentColor" opacity="0.8" />
      <rect
        x="64"
        y="24"
        width="44"
        height="20"
        rx="5"
        stroke="var(--color-text-subtle)"
        strokeWidth="1"
      />
      <circle cx="74" cy="34" r="2.5" fill="currentColor" />
      <circle cx="84" cy="34" r="2.5" fill="currentColor" />
      <circle cx="94" cy="34" r="2.5" fill="currentColor" />
      <line
        x1="112"
        y1="34"
        x2="128"
        y2="34"
        stroke="var(--color-text-subtle)"
        strokeWidth="1"
      />
      <circle cx="138" cy="34" r="6" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="158" cy="34" r="2.5" fill="currentColor" opacity="0.7" />
    </svg>
  );
}

export default function ExperimentsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Nav />

      <main className="editorial-container flex-1 space-y-12">
        <div id="stage" className="scroll-mt-8">
          <QueueJamStage />
        </div>

        <section className="space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-[1.45rem] font-medium tracking-[-0.02em] text-[var(--color-text)]">
              Experiments
            </h1>
            <p className="text-[0.95rem] text-[var(--color-text-muted)]">
              Small interactive playgrounds for queues, routing, and failure recovery.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
            {EXPERIMENTS.map((item) => (
              <Link
                key={item.slug}
                href={item.href}
                className="group block space-y-2.5"
              >
                <div className="h-[116px] w-full rounded-xl stage-dots border border-[var(--color-border)] relative overflow-hidden flex items-center justify-center transition-colors group-hover:border-[var(--color-text-subtle)]">
                  <span className="absolute top-2.5 left-3 font-mono text-[0.7rem] text-[var(--color-text-muted)]">
                    {item.tag}
                  </span>
                  <div className="pt-3">
                    <ExperimentGlyph kind={item.kind} />
                  </div>
                </div>

                <div className="space-y-0.5">
                  <h2 className="text-[0.95rem] font-medium text-[var(--color-text)] group-hover:underline decoration-[var(--color-underline-link)] underline-offset-4">
                    {item.title}
                  </h2>
                  <p className="text-[0.84rem] leading-snug text-[var(--color-text-muted)]">
                    {item.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <div id="retry-storm" className="scroll-mt-8">
          <RetryStormDemo />
        </div>

        <section id="load-balancer" className="scroll-mt-8 space-y-3">
          <div className="space-y-1">
            <h2 className="text-[1rem] font-medium tracking-[-0.01em] text-[var(--color-text)]">
              Load Balancer Playground
            </h2>
            <p className="text-[0.88rem] text-[var(--color-text-muted)]">
              Four servers, four routing algorithms, and simulated node failures.
            </p>
          </div>
          <LoadBalancerStage />
        </section>
      </main>

      <Footer />
    </div>
  );
}
