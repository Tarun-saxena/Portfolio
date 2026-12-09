"use client";

import React, { useEffect, useRef } from "react";
import { StageFrame } from "./StageFrame";

interface JobDot {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  state: "entering" | "queued" | "processing" | "exiting";
  isBurst: boolean;
  alpha: number;
}

interface TapRipple {
  x: number;
  y: number;
  startTime: number;
}

interface ThemeColors {
  isDark: boolean;
  inkRgb: string;
  textSubtle: string;
  accent: string;
  warn: string;
}

function readThemeColors(): ThemeColors {
  const root = document.documentElement;
  const isDark = root.classList.contains("dark");
  const styles = getComputedStyle(root);
  const inkRgb =
    styles.getPropertyValue("--ink-rgb").trim() ||
    (isDark ? "236, 236, 236" : "26, 26, 26");
  const textSubtle =
    styles.getPropertyValue("--color-text-subtle").trim() ||
    (isDark ? "#6f6f6f" : "#999999");

  return {
    isDark,
    inkRgb,
    textSubtle,
    accent: isDark ? "#34d399" : "#059669",
    warn: isDark ? "#fbbf24" : "#d97706",
  };
}

export function QueueJamStage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const injectBurstRef = useRef<((x?: number, y?: number) => void) | null>(null);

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
    let nextArrivalAt = lastFrameTime + 350;

    let nextJobId = 1;
    let workerProgress = 0;
    let activeJob: JobDot | null = null;
    let staticQueueCount = 4;

    const jobs: JobDot[] = [];
    const ripples: TapRipple[] = [];
    const pointer = { x: -100, y: -100, active: false };

    const AMBIENT_INTERVAL_MS = 620;
    const PROCESS_DURATION_SEC = 0.38;
    const MAX_QUEUED = 72;

    const getGeometry = () => {
      const w = Math.max(240, width);
      const h = Math.max(120, height);
      const centerY = h * 0.5;
      const workerX = Math.round(w * 0.72);
      const queueRight = workerX - 28;
      const queueLeft = Math.max(58, Math.round(w * 0.22));
      const exitX = w - 12;
      return { w, h, centerY, workerX, queueLeft, queueRight, exitX };
    };

    const getQueueSlotPos = (
      index: number,
      queueRight: number,
      queueLeft: number,
      centerY: number
    ): { x: number; y: number } => {
      const rows = 4;
      const rowSpacing = 11;
      const colSpacing = 11;
      const col = Math.floor(index / rows);
      const row = index % rows;
      const yOffset = (row - (rows - 1) / 2) * rowSpacing;
      const maxCols = Math.max(4, Math.floor((queueRight - queueLeft) / colSpacing));
      const clampedCol = Math.min(col, maxCols + 2);
      const x = queueRight - clampedCol * colSpacing;
      const y = centerY + yOffset;
      return { x, y };
    };

    const seedInitialJobs = () => {
      if (width <= 0) return;
      jobs.length = 0;
      activeJob = null;
      const { queueRight, queueLeft, centerY } = getGeometry();
      // Start with 2 calm jobs in the pipeline
      const slot0 = getQueueSlotPos(0, queueRight, queueLeft, centerY);
      jobs.push({
        id: nextJobId++,
        x: slot0.x,
        y: slot0.y,
        vx: 0,
        vy: 0,
        state: "queued",
        isBurst: false,
        alpha: 1,
      });
      jobs.push({
        id: nextJobId++,
        x: 34,
        y: centerY,
        vx: 110,
        vy: 0,
        state: "entering",
        isBurst: false,
        alpha: 1,
      });
    };

    const drawStaticFrame = () => {
      if (width <= 0 || height <= 0) return;
      const { w, h, centerY, workerX, queueLeft, queueRight, exitX } = getGeometry();
      ctx.clearRect(0, 0, w, h);

      // Baseline flow rail
      ctx.beginPath();
      ctx.moveTo(16, centerY);
      ctx.lineTo(exitX, centerY);
      ctx.strokeStyle = `rgba(${theme.inkRgb}, ${theme.isDark ? 0.1 : 0.08})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Queue bracket hint
      ctx.beginPath();
      ctx.roundRect(
        queueLeft - 6,
        centerY - 26,
        Math.max(40, queueRight - queueLeft + 14),
        52,
        6
      );
      ctx.strokeStyle = `rgba(${theme.inkRgb}, ${theme.isDark ? 0.1 : 0.08})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Static entering dots
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.arc(28 + i * 22, centerY, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${theme.inkRgb}, ${theme.isDark ? 0.55 : 0.45})`;
        ctx.fill();
      }

      // Static queued dots
      for (let i = 0; i < staticQueueCount; i++) {
        const slot = getQueueSlotPos(i, queueRight, queueLeft, centerY);
        ctx.beginPath();
        ctx.arc(slot.x, slot.y, 2.8, 0, Math.PI * 2);
        ctx.fillStyle =
          staticQueueCount > 8
            ? theme.warn
            : `rgba(${theme.inkRgb}, ${theme.isDark ? 0.68 : 0.58})`;
        ctx.fill();
      }

      // Worker node
      ctx.beginPath();
      ctx.roundRect(workerX - 11, centerY - 11, 22, 22, 6);
      ctx.fillStyle = `rgba(${theme.inkRgb}, ${theme.isDark ? 0.07 : 0.04})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(${theme.inkRgb}, ${theme.isDark ? 0.32 : 0.25})`;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(workerX, centerY, 3, 0, Math.PI * 2);
      ctx.fillStyle = theme.accent;
      ctx.fill();

      // Static exiting dots
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.arc(workerX + 28 + i * 24, centerY, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = theme.accent;
        ctx.globalAlpha = 0.7 - i * 0.25;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillStyle = theme.textSubtle;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`queue · ${staticQueueCount}`, (queueLeft + queueRight) * 0.5, centerY - 36);
      ctx.fillText("worker", workerX, centerY + 21);
    };

    const drawScene = (now: number) => {
      if (reducedMotion) {
        drawStaticFrame();
        return;
      }
      if (width <= 0 || height <= 0) return;

      const { w, h, centerY, workerX, queueLeft, queueRight, exitX } = getGeometry();
      ctx.clearRect(0, 0, w, h);

      // Subtle flow rail
      ctx.beginPath();
      ctx.moveTo(14, centerY);
      ctx.lineTo(exitX, centerY);
      ctx.strokeStyle = `rgba(${theme.inkRgb}, ${theme.isDark ? 0.09 : 0.07})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Queue zone subtle container
      const boxW = Math.max(40, queueRight - queueLeft + 14);
      ctx.beginPath();
      ctx.roundRect(queueLeft - 6, centerY - 26, boxW, 52, 6);
      ctx.strokeStyle = `rgba(${theme.inkRgb}, ${theme.isDark ? 0.1 : 0.08})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Tap ripples
      for (const r of ripples) {
        const age = (now - r.startTime) / 420;
        if (age >= 0 && age <= 1) {
          ctx.beginPath();
          ctx.arc(r.x, r.y, 4 + age * 16, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${theme.inkRgb}, ${((1 - age) * 0.25).toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }

      // Count queued items for backpressure tint
      let queuedCount = 0;
      for (const j of jobs) {
        if (j.state === "queued") queuedCount += 1;
      }
      const jammed = queuedCount > 10;

      // Draw job dots
      for (const j of jobs) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, j.alpha));
        ctx.beginPath();
        ctx.arc(j.x, j.y, 2.8, 0, Math.PI * 2);
        if (j.state === "exiting") {
          ctx.fillStyle = theme.accent;
        } else if (j.state === "queued" && jammed) {
          ctx.fillStyle = theme.warn;
        } else if (j.isBurst) {
          ctx.fillStyle = `rgba(${theme.inkRgb}, ${theme.isDark ? 0.82 : 0.72})`;
        } else {
          ctx.fillStyle = `rgba(${theme.inkRgb}, ${theme.isDark ? 0.55 : 0.46})`;
        }
        ctx.fill();
        ctx.restore();
      }

      // Draw worker node
      const hoveringWorker =
        pointer.active && Math.hypot(pointer.x - workerX, pointer.y - centerY) < 28;

      ctx.beginPath();
      ctx.roundRect(workerX - 11, centerY - 11, 22, 22, 6);
      ctx.fillStyle = `rgba(${theme.inkRgb}, ${
        hoveringWorker ? (theme.isDark ? 0.12 : 0.08) : theme.isDark ? 0.07 : 0.04
      })`;
      ctx.fill();
      ctx.strokeStyle = `rgba(${theme.inkRgb}, ${
        activeJob ? (theme.isDark ? 0.4 : 0.32) : theme.isDark ? 0.24 : 0.18
      })`;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Worker processing progress arc & dot
      if (activeJob) {
        ctx.beginPath();
        ctx.arc(
          workerX,
          centerY,
          7,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * Math.min(1, workerProgress)
        );
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(workerX, centerY, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = jammed ? theme.warn : `rgba(${theme.inkRgb}, ${theme.isDark ? 0.85 : 0.78})`;
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(workerX, centerY, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${theme.inkRgb}, ${theme.isDark ? 0.35 : 0.28})`;
        ctx.fill();
      }

      // Micro-labels
      ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillStyle = jammed ? theme.warn : theme.textSubtle;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const queueLabel = queuedCount > 0 ? `queue · ${queuedCount}` : "queue";
      ctx.fillText(queueLabel, (queueLeft + queueRight) * 0.5, centerY - 36);

      ctx.fillStyle = theme.textSubtle;
      ctx.fillText("worker", workerX, centerY + 21);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
      lastFrameTime = now;

      const { centerY, workerX, queueLeft, queueRight, exitX } = getGeometry();

      // Ambient ingress stream
      if (now >= nextArrivalAt) {
        nextArrivalAt = now + AMBIENT_INTERVAL_MS;
        const totalActive = jobs.filter(
          (j) => j.state === "entering" || j.state === "queued"
        ).length;
        if (totalActive < MAX_QUEUED) {
          jobs.push({
            id: nextJobId++,
            x: 10,
            y: centerY + (((nextJobId * 7) % 11) - 5) * 1.1,
            vx: 130,
            vy: 0,
            state: "entering",
            isBurst: false,
            alpha: 0.9,
          });
        }
      }

      // Update entering jobs -> transition to queued near queue back
      const queuedJobs = jobs.filter((j) => j.state === "queued");
      const tailSlot = getQueueSlotPos(queuedJobs.length, queueRight, queueLeft, centerY);

      for (const j of jobs) {
        if (j.state === "entering") {
          const targetX = Math.max(queueLeft - 4, tailSlot.x);
          const dx = targetX - j.x;
          const dy = tailSlot.y - j.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 10 || j.x >= queueRight) {
            j.state = "queued";
            queuedJobs.push(j);
          } else {
            const speed = j.isBurst ? 220 : 145;
            j.vx += ((dx / dist) * speed - j.vx) * Math.min(1, dt * 8);
            j.vy += ((dy / dist) * speed - j.vy) * Math.min(1, dt * 8);
            j.x += j.vx * dt;
            j.y += j.vy * dt;
            j.alpha = Math.min(1, j.alpha + dt * 4);
          }
        }
      }

      // Position queued jobs into clean slots (slot 0 closest to worker)
      let slotIdx = 0;
      for (const j of jobs) {
        if (j.state === "queued") {
          const slot = getQueueSlotPos(slotIdx, queueRight, queueLeft, centerY);
          const factor = Math.min(1, dt * 11);
          j.x += (slot.x - j.x) * factor;
          j.y += (slot.y - j.y) * factor;
          j.alpha = 1;
          slotIdx += 1;
        }
      }

      // Worker processing
      if (!activeJob) {
        const nextIdx = jobs.findIndex((j) => j.state === "queued");
        if (nextIdx !== -1) {
          const picked = jobs.splice(nextIdx, 1)[0];
          picked.state = "processing";
          activeJob = picked;
          workerProgress = 0;
        }
      } else {
        workerProgress += dt / PROCESS_DURATION_SEC;
        if (workerProgress >= 1) {
          const finished = activeJob;
          activeJob = null;
          workerProgress = 0;
          finished.state = "exiting";
          finished.x = workerX + 12;
          finished.y = centerY + (((finished.id * 13) % 7) - 3) * 0.8;
          finished.vx = 135;
          finished.vy = 0;
          finished.alpha = 1;
          jobs.push(finished);
        }
      }

      // Advance exiting jobs and prune offscreen
      for (let i = jobs.length - 1; i >= 0; i--) {
        const j = jobs[i];
        if (j.state === "exiting") {
          j.x += j.vx * dt;
          const progress = (j.x - workerX) / Math.max(40, exitX - workerX);
          j.alpha = Math.max(0, 1 - progress * 1.05);
          if (j.x >= exitX || j.alpha <= 0.02) {
            jobs.splice(i, 1);
          }
        }
      }

      // Prune ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        if (now - ripples[i].startTime > 440) {
          ripples.splice(i, 1);
        }
      }

      drawScene(now);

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
        drawScene(performance.now());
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

      if (prevW <= 0 && jobs.length === 0) {
        seedInitialJobs();
      } else if (prevW > 0 && width > 0) {
        const scale = width / prevW;
        for (const j of jobs) {
          j.x *= scale;
        }
      }
      drawScene(performance.now());
    };

    injectBurstRef.current = (clickX?: number, clickY?: number) => {
      const now = performance.now();
      const { centerY, workerX } = getGeometry();

      if (reducedMotion) {
        staticQueueCount = staticQueueCount >= 16 ? 4 : staticQueueCount + 4;
        drawScene(now);
        return;
      }

      const cx =
        typeof clickX === "number"
          ? Math.max(18, Math.min(workerX - 30, clickX))
          : Math.max(24, Math.round(width * 0.14));
      const cy =
        typeof clickY === "number"
          ? Math.max(20, Math.min(height - 20, clickY))
          : centerY;

      ripples.push({ x: typeof clickX === "number" ? clickX : cx, y: cy, startTime: now });

      const currentCount = jobs.filter(
        (j) => j.state === "entering" || j.state === "queued"
      ).length;
      const room = Math.max(0, MAX_QUEUED - currentCount);
      const burstCount = Math.min(12, room);

      for (let i = 0; i < burstCount; i++) {
        const angle = (i / Math.max(1, burstCount)) * Math.PI * 2;
        const radius = 6 + (i % 3) * 6;
        jobs.push({
          id: nextJobId++,
          x: Math.max(10, cx + Math.cos(angle) * radius),
          y: Math.max(14, Math.min(height - 14, cy + Math.sin(angle) * radius)),
          vx: 160 + Math.cos(angle) * 40,
          vy: Math.sin(angle) * 40,
          state: "entering",
          isBurst: true,
          alpha: 0.95,
        });
      }

      startLoopIfAllowed();
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("pointercancel", onPointerLeave);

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
      drawScene(performance.now());
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style"],
    });

    startLoopIfAllowed();

    return () => {
      injectBurstRef.current = null;
      if (rafId !== null) cancelAnimationFrame(rafId);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("pointercancel", onPointerLeave);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      themeObserver.disconnect();
      motionQuery.removeEventListener("change", handleMotionChange);
      window.removeEventListener("resize", handleWindowResize);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !injectBurstRef.current) return;
    const rect = canvas.getBoundingClientRect();
    injectBurstRef.current(e.clientX - rect.left, e.clientY - rect.top);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      injectBurstRef.current?.();
    }
  };

  return (
    <StageFrame caption="Click around and have fun.">
      <canvas
        ref={canvasRef}
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onKeyDown={handleKeyDown}
        aria-label="Interactive job queue simulation. Click or press Space to inject a burst of jobs."
        className="block w-full h-full cursor-pointer select-none touch-manipulation"
      />
    </StageFrame>
  );
}

export default QueueJamStage;
