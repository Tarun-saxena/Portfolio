"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { StageFrame } from "./StageFrame";

export interface BlogStageProps {
  titles?: string[];
}

const DEFAULT_WORDS = [
  "queues",
  "postgres",
  "retries",
  "idempotency",
  "backpressure",
  "caching",
  "locks",
  "streams",
  "workers",
  "timeouts",
  "indexes",
  "latency",
  "webhooks",
  "nginx",
];

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "in",
  "on",
  "at",
  "to",
  "for",
  "of",
  "and",
  "or",
  "with",
  "from",
  "by",
  "is",
  "are",
  "was",
  "be",
  "my",
  "your",
  "our",
  "how",
  "why",
  "what",
  "when",
  "that",
  "this",
  "into",
  "under",
  "over",
  "without",
  "using",
  "about",
  "after",
  "before",
  "not",
  "it",
  "its",
  "we",
]);

function extractWords(titles?: string[]): string[] {
  if (!titles || titles.length === 0) {
    return DEFAULT_WORDS.slice(0, 14);
  }

  const seen = new Set<string>();
  const words: string[] = [];

  for (const title of titles) {
    const tokens = title.split(/[^a-zA-Z0-9-]+/);
    for (const raw of tokens) {
      const token = raw.toLowerCase().replace(/^-+|-+$/g, "");
      if (token.length < 3) continue;
      if (/^\d+$/.test(token)) continue;
      if (STOP_WORDS.has(token)) continue;
      if (seen.has(token)) continue;
      seen.add(token);
      words.push(token);
      if (words.length >= 14) return words;
    }
  }

  if (words.length === 0) {
    return DEFAULT_WORDS.slice(0, 14);
  }

  if (words.length < 8) {
    for (const fallback of DEFAULT_WORDS) {
      if (!seen.has(fallback)) {
        seen.add(fallback);
        words.push(fallback);
      }
      if (words.length >= 12) break;
    }
  }

  return words;
}

interface WordNode {
  word: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  wanderSpeed: number;
}

interface ThemeColors {
  isDark: boolean;
  inkRgb: string;
}

function readThemeColors(): ThemeColors {
  const root = document.documentElement;
  const isDark = root.classList.contains("dark");
  const styles = getComputedStyle(root);
  const inkRgb =
    styles.getPropertyValue("--ink-rgb").trim() ||
    (isDark ? "236, 236, 236" : "26, 26, 26");

  return { isDark, inkRgb };
}

export function BlogStage({ titles }: BlogStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const titlesKey = (titles ?? []).join("\u0000");

  const words = useMemo(() => {
    const list = titlesKey ? titlesKey.split("\u0000") : undefined;
    return extractWords(list);
  }, [titlesKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 170;
    let dpr = 1;

    let isVisible = true;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;
    let theme = readThemeColors();

    let rafId: number | null = null;
    let lastFrameTime = performance.now();

    const pointer = {
      x: 0,
      y: 0,
      active: false,
      boostUntil: 0,
    };

    const nodes: WordNode[] = words.map((word, idx) => {
      const cols = Math.min(words.length, 5);
      const rows = Math.ceil(words.length / cols);
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const jitterX = ((idx * 53) % 19) - 9;
      const jitterY = ((idx * 37) % 15) - 7;
      const normX = (col + 0.5) / cols;
      const normY = (row + 0.5) / Math.max(1, rows);
      const angle = ((idx * 137.5) % 360) * (Math.PI / 180);
      const speed = 7 + (idx % 4) * 2;

      return {
        word,
        x: normX * 560 + jitterX,
        y: 24 + normY * 122 + jitterY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        angle,
        wanderSpeed: speed,
      };
    });

    const padX = 36;
    const padY = 22;

    const layoutNodesForWidth = (prevW: number, nextW: number, nextH: number) => {
      if (nextW <= 0) return;
      const usableW = Math.max(80, nextW - padX * 2);
      const usableH = Math.max(40, nextH - padY * 2);

      if (prevW <= 0) {
        const cols = Math.min(nodes.length, Math.max(3, Math.floor(nextW / 110)));
        const rows = Math.max(1, Math.ceil(nodes.length / cols));
        nodes.forEach((n, idx) => {
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const jitterX = (((idx * 29) % 17) - 8) * (nextW < 420 ? 0.5 : 1);
          const jitterY = ((idx * 19) % 13) - 6;
          n.x = Math.min(
            nextW - 58,
            Math.max(20, padX + ((col + 0.5) / cols) * usableW + jitterX)
          );
          n.y = Math.min(
            nextH - padY,
            Math.max(padY, padY + ((row + 0.5) / rows) * usableH + jitterY)
          );
        });
      } else {
        const scale = nextW / prevW;
        for (const n of nodes) {
          n.x = Math.min(nextW - 58, Math.max(20, n.x * scale));
          n.y = Math.min(nextH - padY, Math.max(padY, n.y));
        }
      }
    };

    const drawScene = () => {
      if (width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);

      const linkThreshold = width < 420 ? 78 : 96;
      const linkThresholdSq = linkThreshold * linkThreshold;

      // Thin connecting lines between nearby nodes
      ctx.lineWidth = 0.8;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < linkThresholdSq) {
            const dist = Math.sqrt(distSq);
            const alpha = (1 - dist / linkThreshold) * (theme.isDark ? 0.17 : 0.14);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${theme.inkRgb}, ${alpha.toFixed(3)})`;
            ctx.stroke();
          }
        }
      }

      // Nodes + labels
      ctx.font =
        '11px ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";

      for (const n of nodes) {
        let proximity = 0;
        if (pointer.active) {
          const dx = n.x - pointer.x;
          const dy = n.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 85) {
            proximity = 1 - dist / 85;
          }
        }

        const dotAlpha = (theme.isDark ? 0.45 : 0.38) + proximity * 0.35;
        const textAlpha = (theme.isDark ? 0.62 : 0.56) + proximity * 0.32;

        ctx.beginPath();
        ctx.arc(n.x, n.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${theme.inkRgb}, ${dotAlpha.toFixed(3)})`;
        ctx.fill();

        ctx.fillStyle = `rgba(${theme.inkRgb}, ${textAlpha.toFixed(3)})`;
        ctx.fillText(n.word, n.x + 6, n.y + 0.5);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
      lastFrameTime = now;

      const maxX = Math.max(40, width - 58);
      const minX = 20;
      const maxY = Math.max(36, height - padY);
      const minY = padY;

      const repulseRadius = 80;
      const isBoosted = now < pointer.boostUntil;
      const repulseStrength = isBoosted ? 220 : 125;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];

        // Gentle organic wander
        n.angle += (((i % 2 === 0 ? 1 : -1) * 0.35) + Math.sin(now * 0.0007 + i) * 0.25) * dt;
        const targetVx = Math.cos(n.angle) * n.wanderSpeed;
        const targetVy = Math.sin(n.angle) * n.wanderSpeed;
        n.vx += (targetVx - n.vx) * Math.min(1, dt * 1.4);
        n.vy += (targetVy - n.vy) * Math.min(1, dt * 1.4);

        // Cursor gentle repulsion
        if (pointer.active) {
          const dx = n.x - pointer.x;
          const dy = n.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < repulseRadius) {
            const nx = dist > 0.5 ? dx / dist : Math.cos(i);
            const ny = dist > 0.5 ? dy / dist : Math.sin(i);
            const force = ((repulseRadius - dist) / repulseRadius) * repulseStrength;
            n.vx += nx * force * dt;
            n.vy += ny * force * dt;
          }
        }

        // Soft node-to-node separation so words don't pile on each other
        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.1 && dist < 38) {
            const push = ((38 - dist) / 38) * 28 * dt;
            const ux = dx / dist;
            const uy = dy / dist;
            n.vx += ux * push;
            n.vy += uy * push;
            m.vx -= ux * push;
            m.vy -= uy * push;
          }
        }

        // Clamp speed so motion stays calm
        const speed = Math.hypot(n.vx, n.vy);
        if (speed > 72) {
          n.vx = (n.vx / speed) * 72;
          n.vy = (n.vy / speed) * 72;
        }

        n.x += n.vx * dt;
        n.y += n.vy * dt;

        // Soft boundary reflection
        if (n.x < minX) {
          n.x = minX;
          n.vx = Math.abs(n.vx);
          n.angle = Math.atan2(n.vy, n.vx);
        } else if (n.x > maxX) {
          n.x = maxX;
          n.vx = -Math.abs(n.vx);
          n.angle = Math.atan2(n.vy, n.vx);
        }

        if (n.y < minY) {
          n.y = minY;
          n.vy = Math.abs(n.vy);
          n.angle = Math.atan2(n.vy, n.vx);
        } else if (n.y > maxY) {
          n.y = maxY;
          n.vy = -Math.abs(n.vy);
          n.angle = Math.atan2(n.vy, n.vx);
        }
      }

      drawScene();

      if (isVisible && !reducedMotion) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const startLoopIfAllowed = () => {
      if (reducedMotion || !isVisible) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        drawScene();
        return;
      }
      if (rafId === null) {
        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const syncSize = () => {
      const prevW = width;
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height || 170;
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layoutNodesForWidth(prevW, width, height);
      drawScene();
    };

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = clientX - rect.left;
      pointer.y = clientY - rect.top;
      pointer.active = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
    };

    const onPointerDown = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
      pointer.boostUntil = performance.now() + 260;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        pointer.active = false;
      }
    };

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("pointercancel", onPointerLeave);
    canvas.addEventListener("pointerup", onPointerUp);

    syncSize();

    const resizeObserver = new ResizeObserver(() => {
      syncSize();
    });
    resizeObserver.observe(canvas);

    const handleWindowResize = () => syncSize();
    window.addEventListener("resize", handleWindowResize);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        startLoopIfAllowed();
      },
      { threshold: 0.02 }
    );
    intersectionObserver.observe(canvas);

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      startLoopIfAllowed();
    };
    motionQuery.addEventListener("change", handleMotionChange);

    const themeObserver = new MutationObserver(() => {
      theme = readThemeColors();
      drawScene();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style"],
    });

    startLoopIfAllowed();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("pointercancel", onPointerLeave);
      canvas.removeEventListener("pointerup", onPointerUp);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      themeObserver.disconnect();
      motionQuery.removeEventListener("change", handleMotionChange);
      window.removeEventListener("resize", handleWindowResize);
    };
  }, [words]);

  return (
    <StageFrame caption="Drawn from the words in my latest posts.">
      <canvas
        ref={canvasRef}
        aria-label="Interactive constellation of words from blog posts. Move cursor to gently push nodes away."
        className="block w-full h-full select-none touch-pan-y"
      />
    </StageFrame>
  );
}

export default BlogStage;
