import React from "react";
import Link from "next/link";
import { EXPERIMENTS } from "@/content/experiments";

function ExperimentThumbnail({ slug }: { slug: string }) {
  if (slug === "retry-storm-simulator") {
    return (
      <svg
        viewBox="0 0 240 120"
        className="w-full h-full text-[var(--color-text)]"
        fill="none"
        aria-hidden="true"
      >
        <line
          x1="20"
          y1="96"
          x2="220"
          y2="96"
          stroke="currentColor"
          strokeOpacity="0.15"
          strokeWidth="1"
        />
        <path
          d="M24 92 L54 88 L72 62 L88 86 L108 32 L126 78 L148 24 L168 84 L190 54 L216 90"
          stroke="currentColor"
          strokeOpacity="0.7"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="108" cy="32" r="3" fill="currentColor" fillOpacity="0.8" />
        <circle cx="148" cy="24" r="3" fill="#10b981" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 240 120"
      className="w-full h-full text-[var(--color-text)]"
      fill="none"
      aria-hidden="true"
    >
      <line
        x1="56"
        y1="60"
        x2="176"
        y2="28"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeWidth="1.25"
      />
      <line
        x1="56"
        y1="60"
        x2="176"
        y2="50"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      <line
        x1="56"
        y1="60"
        x2="176"
        y2="72"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeWidth="1.25"
      />
      <line
        x1="56"
        y1="60"
        x2="176"
        y2="94"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeWidth="1.25"
      />
      <circle cx="56" cy="60" r="6" fill="currentColor" fillOpacity="0.85" />
      <circle cx="116" cy="55" r="3" fill="#10b981" />
      <circle cx="176" cy="28" r="5" fill="currentColor" fillOpacity="0.25" />
      <circle cx="176" cy="50" r="5" fill="currentColor" fillOpacity="0.8" />
      <circle cx="176" cy="72" r="5" fill="currentColor" fillOpacity="0.25" />
      <circle cx="176" cy="94" r="5" fill="currentColor" fillOpacity="0.25" />
    </svg>
  );
}

export function ExperimentsPreview() {
  const featured = EXPERIMENTS.slice(0, 2);

  return (
    <section aria-labelledby="experiments-preview-heading">
      <div className="flex items-baseline justify-between gap-4">
        <h2
          id="experiments-preview-heading"
          className="text-[1rem] font-medium tracking-[-0.01em] text-[var(--color-text)]"
        >
          Experiments
        </h2>
        <Link
          href="/experiments"
          className="text-[0.88rem] text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors shrink-0"
        >
          See all -&gt;
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {featured.map((item) => (
          <Link key={item.slug} href={item.href} className="group block">
            <div className="aspect-[16/10] w-full rounded-xl bg-[var(--color-card-soft)] overflow-hidden p-3 transition-opacity duration-150 group-hover:opacity-90">
              <ExperimentThumbnail slug={item.slug} />
            </div>
            <h3 className="mt-2.5 text-[0.95rem] font-medium text-[var(--color-text)] group-hover:underline decoration-[var(--color-underline-link)] underline-offset-4">
              {item.title}
            </h3>
            <p className="mt-0.5 text-[0.85rem] text-[var(--color-text-muted)] leading-snug line-clamp-2">
              {item.description}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default ExperimentsPreview;
