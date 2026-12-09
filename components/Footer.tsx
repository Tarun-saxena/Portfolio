"use client";

import React, { useEffect, useState } from "react";
import { Mail, Rss } from "lucide-react";

const WEATHER_CACHE_KEY = "delhi_weather_cache_v1";
const WEATHER_TTL_MS = 30 * 60 * 1000;

function describeWeatherCode(code: number): string {
  if (code === 0) return "Clear";
  if (code <= 3) return "Partly cloudy";
  if (code === 45 || code === 48) return "Foggy";
  if (code >= 51 && code <= 57) return "Drizzle";
  if (code >= 61 && code <= 67) return "Rain";
  if (code >= 71 && code <= 77) return "Snow";
  if (code >= 80 && code <= 82) return "Showers";
  if (code >= 95) return "Thunderstorm";
  return "Haze";
}

function formatDelhiTime(): string {
  try {
    const formatted = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(new Date());
    return `${formatted.toUpperCase()} in Delhi`;
  } catch {
    return "Delhi, India";
  }
}

export function Footer() {
  const [timeText, setTimeText] = useState<string>("");
  const [weatherText, setWeatherText] = useState<string>("");

  useEffect(() => {
    const updateClock = () => setTimeText(formatDelhiTime());
    updateClock();
    const timer = setInterval(updateClock, 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadWeather() {
      try {
        const cachedRaw = localStorage.getItem(WEATHER_CACHE_KEY);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw) as { ts: number; text: string };
          if (Date.now() - cached.ts < WEATHER_TTL_MS && cached.text) {
            if (active) setWeatherText(cached.text);
            return;
          }
        }
      } catch {
        // Ignore storage read errors
      }

      try {
        const res = await fetch(
          "https://api.open-meteo.com/v1/forecast?latitude=28.61&longitude=77.21&current=temperature_2m,weather_code"
        );
        if (!res.ok) return;
        const data = (await res.json()) as {
          current?: { temperature_2m?: number; weather_code?: number };
        };
        const temp = data.current?.temperature_2m;
        const code = data.current?.weather_code;
        if (typeof temp !== "number" || typeof code !== "number") return;

        const text = `${describeWeatherCode(code)}, ${Math.round(temp)}°C`;
        if (active) setWeatherText(text);

        try {
          localStorage.setItem(
            WEATHER_CACHE_KEY,
            JSON.stringify({ ts: Date.now(), text })
          );
        } catch {
          // Ignore storage write errors
        }
      } catch {
        // Fail silently to just the time
      }
    }

    loadWeather();
    return () => {
      active = false;
    };
  }, []);

  return (
    <footer className="editorial-container mt-16 pb-12">
      <div className="pt-6 border-t border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-[0.9rem] leading-snug">
          <p className="text-[var(--color-text)]">&copy; 2026 Tarun Saxena</p>
          <p className="text-[0.85rem] text-[var(--color-text-muted)] mt-0.5 min-h-[1.25em]">
            {timeText || "Delhi, India"}
            {weatherText ? ` · ${weatherText}` : ""}
          </p>
        </div>

        <div className="flex items-center gap-4 text-[var(--color-text-muted)]">
          <a
            href="https://github.com/Tarun-saxena"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            title="GitHub"
            className="hover:text-[var(--color-text)] transition-colors"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
              />
            </svg>
          </a>
          <a
            href="https://x.com/Tarun__Saxena"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="X (Twitter)"
            title="X (Twitter)"
            className="hover:text-[var(--color-text)] transition-colors"
          >
            <svg className="w-[15px] h-[15px]" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>
          <a
            href="https://www.linkedin.com/in/tarun-saxena-aa46a523a/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            title="LinkedIn"
            className="hover:text-[var(--color-text)] transition-colors"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
            </svg>
          </a>
          <a
            href="mailto:tarunsaxena1712@gmail.com"
            aria-label="Email"
            title="Email"
            className="hover:text-[var(--color-text)] transition-colors"
          >
            <Mail className="w-4 h-4" />
          </a>
          <a
            href="/rss.xml"
            aria-label="RSS feed"
            title="RSS feed"
            className="hover:text-[var(--color-text)] transition-colors"
          >
            <Rss className="w-4 h-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}
