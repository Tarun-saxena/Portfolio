"use client";

import React, { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { Sun, Moon, Volume2, VolumeX } from "lucide-react";

const emptySubscribe = () => () => {};
const MUTE_STORAGE_KEY = "portfolio_theme_sound_muted";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Notes", href: "/notes" },
  { label: "Experiments", href: "/experiments" },
  { label: "Work", href: "/work" },
  { label: "Resume", href: "/resume" },
];

function readMutedPreference(): boolean {
  try {
    return localStorage.getItem(MUTE_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function Nav() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const audioCtxRef = useRef<AudioContext | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return readMutedPreference();
  });

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const playTick = (nextTheme: "light" | "dark") => {
    if (isMuted) return;
    try {
      if (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        void ctx.resume();
      }

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      const startFreq = nextTheme === "light" ? 860 : 500;
      const endFreq = nextTheme === "light" ? 640 : 370;
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.08);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.085);
    } catch {
      // Audio synthesis should never block theme switching
    }
  };

  const handleThemeToggle = () => {
    const nextTheme = resolvedTheme === "dark" ? "light" : "dark";
    playTick(nextTheme);
    setTheme(nextTheme);
  };

  const handleMuteToggle = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    try {
      localStorage.setItem(MUTE_STORAGE_KEY, String(nextMuted));
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <header className="editorial-container pt-10 pb-8">
      <div>
        <Link
          href="/"
          className="text-[1rem] font-medium tracking-[-0.01em] text-[var(--color-text)] hover:opacity-80 transition-opacity"
        >
          Tarun Saxena
        </Link>
      </div>

      <div className="mt-3 flex items-center justify-between gap-4">
        <nav aria-label="Primary">
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[0.95rem]">
            {NAV_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={
                      active
                        ? "text-[var(--color-text)] underline decoration-[var(--color-underline-nav)] underline-offset-[5px] decoration-[1px]"
                        : "text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
                    }
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-1.5 shrink-0 -mr-1">
          <button
            type="button"
            onClick={handleMuteToggle}
            aria-label={isMuted ? "Unmute theme sound" : "Mute theme sound"}
            title={isMuted ? "Unmute theme sound" : "Mute theme sound"}
            className="p-1 text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors cursor-pointer"
          >
            {mounted ? (
              isMuted ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )
            ) : (
              <span className="block w-3.5 h-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={handleThemeToggle}
            aria-label="Toggle color theme"
            title="Toggle color theme"
            className="p-1 text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors cursor-pointer"
          >
            {mounted ? (
              resolvedTheme === "dark" ? (
                <Sun className="w-3.5 h-3.5" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )
            ) : (
              <span className="block w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
