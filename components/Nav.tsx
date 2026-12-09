"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";

const emptySubscribe = () => () => {};

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Notes", href: "/notes" },
  { label: "Experiments", href: "/experiments" },
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Resume", href: "/resume" },
];

export function Nav() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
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

        <button
          type="button"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          aria-label="Toggle color theme"
          title="Toggle color theme"
          className="shrink-0 p-1 -mr-1 text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors cursor-pointer"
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
    </header>
  );
}
