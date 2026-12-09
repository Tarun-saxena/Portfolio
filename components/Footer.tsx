"use client";

import React, { useEffect, useState } from "react";
import {
  GithubLogo,
  XLogo,
  LinkedinLogo,
  EnvelopeSimple,
} from "@phosphor-icons/react";

const SESSION_KEY = "visit-counted";
const CACHE_KEY = "visitor-count";

function readCachedVisitorCount(): number | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
  } catch {
    return null;
  }
}

function writeCachedVisitorCount(count: number): void {
  try {
    window.localStorage.setItem(CACHE_KEY, String(count));
  } catch {
    // Ignore storage errors
  }
}

function hasCountedSession(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

function markSessionCounted(): void {
  try {
    window.sessionStorage.setItem(SESSION_KEY, "1");
  } catch {
    // Ignore storage errors
  }
}

let visitorCountPromise: Promise<number | null> | null = null;

function postVisitorCountOnce(): Promise<number | null> {
  if (!visitorCountPromise) {
    visitorCountPromise = (async () => {
      try {
        const res = await fetch("/api/visitor", { method: "POST" });
        if (!res.ok) return null;
        const data = (await res.json()) as { count?: number };
        if (typeof data.count === "number") {
          markSessionCounted();
          writeCachedVisitorCount(data.count);
          return data.count;
        }
        return null;
      } catch {
        return null;
      }
    })();
  }
  return visitorCountPromise;
}

export function Footer() {
  const [visitorCount, setVisitorCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    const cached = readCachedVisitorCount();
    if (cached !== null) {
      queueMicrotask(() => {
        if (active) setVisitorCount(cached);
      });
    }

    if (hasCountedSession()) {
      return () => {
        active = false;
      };
    }

    const triggerVisit = () => {
      postVisitorCountOnce().then((count) => {
        if (active && typeof count === "number") {
          setVisitorCount((prev) => (prev !== count ? count : prev));
        }
      });
    };

    const win = window as Window & {
      requestIdleCallback?: (
        cb: () => void,
        opts?: { timeout: number }
      ) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === "function") {
      const idleId = win.requestIdleCallback(triggerVisit, { timeout: 2000 });
      return () => {
        active = false;
        win.cancelIdleCallback?.(idleId);
      };
    }

    const timerId = window.setTimeout(triggerVisit, 200);
    return () => {
      active = false;
      window.clearTimeout(timerId);
    };
  }, []);

  const iconLinkClass =
    "inline-flex items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:-translate-y-[1px] transition-[color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-[var(--color-text)] focus-visible:outline-offset-2 rounded-[3px]";

  return (
    <footer className="editorial-container mt-[120px] sm:mt-[160px] pb-12">
      <div className="pt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-[0.9rem] leading-snug">
          <p className="text-[var(--color-text)]">Thanks for stopping by.</p>
          <p className="text-[0.85rem] text-[var(--color-text-muted)] mt-0.5 min-h-[1.25em] tabular-nums">
            {visitorCount !== null ? (
              <>
                You&apos;re visitor{" "}
                <span className="font-medium text-emerald-600 dark:text-emerald-400">
                  #{visitorCount.toLocaleString()}
                </span>
              </>
            ) : null}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <a
            href="https://github.com/Tarun-saxena"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            title="GitHub"
            className={iconLinkClass}
          >
            <GithubLogo size={20} weight="duotone" aria-hidden="true" />
          </a>
          <a
            href="https://x.com/Tarun__Saxena"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="X (Twitter)"
            title="X (Twitter)"
            className={iconLinkClass}
          >
            <XLogo size={20} weight="duotone" aria-hidden="true" />
          </a>
          <a
            href="https://www.linkedin.com/in/tarun-saxena-aa46a523a/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            title="LinkedIn"
            className={iconLinkClass}
          >
            <LinkedinLogo size={20} weight="duotone" aria-hidden="true" />
          </a>
          <a
            href="mailto:tarunsaxena1712@gmail.com"
            aria-label="Email"
            title="Email"
            className={iconLinkClass}
          >
            <EnvelopeSimple size={20} weight="duotone" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
