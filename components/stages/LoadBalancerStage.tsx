"use client";

import React, { useEffect, useRef, useState } from "react";
import { StageFrame } from "./StageFrame";

type AlgorithmId = "round-robin" | "least-connections" | "random" | "ip-hash";

interface AlgorithmOption {
  id: AlgorithmId;
  label: string;
  lightColor: string;
  darkColor: string;
}

const ALGORITHMS: readonly AlgorithmOption[] = [
  {
    id: "round-robin",
    label: "Round robin",
    lightColor: "#3b82f6",
    darkColor: "#60a5fa",
  },
  {
    id: "least-connections",
    label: "Least connections",
    lightColor: "#0d9488",
    darkColor: "#2dd4bf",
  },
  {
    id: "random",
    label: "Random",
    lightColor: "#d97706",
    darkColor: "#fbbf24",
  },
  {
    id: "ip-hash",
    label: "IP hash",
    lightColor: "#7c3aed",
    darkColor: "#a78bfa",
  },
];

interface ServerState {
  failedUntil: number;
  processingUntil: number[];
  displayLoad: number;
  pulse: number;
  lastHitAt: number;
}

interface Packet {
  id: number;
  startX: number;
  startY: number;
  targetIdx: number;
  startTime: number;
  duration: number;
  color: string;
  rerouteFrom?: { x: number; y: number };
}

interface ClickRipple {
  x: number;
  y: number;
  startTime: number;
  color: string;
}

interface ThemeColors {
  isDark: boolean;
  inkRgb: string;
  textMuted: string;
  textSubtle: string;
  danger: string;
}

function readThemeColors(): ThemeColors {
  const root = document.documentElement;
  const isDark = root.classList.contains("dark");
  const styles = getComputedStyle(root);
  const inkRgb = styles.getPropertyValue("--ink-rgb").trim() || (isDark ? "236, 236, 236" : "26, 26, 26");
  const textMuted = styles.getPropertyValue("--color-text-muted").trim() || (isDark ? "#979797" : "#6b6b6b");
  const textSubtle = styles.getPropertyValue("--color-text-subtle").trim() || (isDark ? "#6f6f6f" : "#999999");

  return {
    isDark,
    inkRgb,
    textMuted,
    textSubtle,
    danger: isDark ? "#ef4444" : "#dc2626",
  };
}

function getAlgorithmColor(id: AlgorithmId, isDark: boolean): string {
  const found = ALGORITHMS.find((a) => a.id === id) ?? ALGORITHMS[0];
  return isDark ? found.darkColor : found.lightColor;
}

function quadPoint(
  p0x: number,
  p0y: number,
  cx: number,
  cy: number,
  p1x: number,
  p1y: number,
  t: number
): { x: number; y: number } {
  const u = 1 - t;
  return {
    x: u * u * p0x + 2 * u * t * cx + t * t * p1x,
    y: u * u * p0y + 2 * u * t * cy + t * t * p1y,
  };
}

export function LoadBalancerStage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [algorithm, setAlgorithm] = useState<AlgorithmId>("round-robin");
  const [servedCount, setServedCount] = useState<number>(0);

  const algorithmRef = useRef<AlgorithmId>("round-robin");
  const fireRequestRef = useRef<((x?: number, y?: number) => void) | null>(null);

  const handleAlgorithmChange = (next: AlgorithmId) => {
    algorithmRef.current = next;
    setAlgorithm(next);
  };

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
    let lastFrameTime = 0;
    const activeTimeouts = new Set<ReturnType<typeof setTimeout>>();

    let packetIdCounter = 1;
    let clickCount = 0;
    let rrCursor = 0;

    const servers: ServerState[] = Array.from({ length: 4 }, () => ({
      failedUntil: 0,
      processingUntil: [],
      displayLoad: 0,
      pulse: 0,
      lastHitAt: 0,
    }));

    const packets: Packet[] = [];
    const ripples: ClickRipple[] = [];

    const getGeometry = () => {
      const w = Math.max(240, width);
      const h = Math.max(120, height);
      const clientX = Math.max(40, Math.round(w * 0.14));
      const clientY = h * 0.5;
      const serverX = Math.min(w - 78, Math.round(w * 0.73));
      const topPad = 31;
      const bottomPad = h - 31;
      const step = (bottomPad - topPad) / 3;
      const serverYs = [0, 1, 2, 3].map((i) => topPad + i * step);
      return { w, h, clientX, clientY, serverX, serverYs };
    };

    const getHealthyIndices = (now: number): number[] => {
      const healthy: number[] = [];
      for (let i = 0; i < servers.length; i++) {
        if (servers[i].failedUntil <= now) healthy.push(i);
      }
      return healthy.length > 0 ? healthy : [0];
    };

    const pickTargetServer = (now: number, clickX: number, clickY: number): number => {
      const healthy = getHealthyIndices(now);
      const algo = algorithmRef.current;

      if (algo === "round-robin") {
        for (let offset = 0; offset < servers.length; offset++) {
          const candidate = (rrCursor + offset) % servers.length;
          if (healthy.includes(candidate)) {
            rrCursor = (candidate + 1) % servers.length;
            return candidate;
          }
        }
        return healthy[0];
      }

      if (algo === "least-connections") {
        const activeCounts = servers.map((srv, idx) => {
          const inFlight = packets.filter((p) => p.targetIdx === idx).length;
          return inFlight + srv.processingUntil.length;
        });

        let bestIdx = healthy[0];
        let bestLoad = activeCounts[bestIdx];
        for (let i = 1; i < healthy.length; i++) {
          const idx = healthy[i];
          if (activeCounts[idx] < bestLoad) {
            bestLoad = activeCounts[idx];
            bestIdx = idx;
          }
        }
        return bestIdx;
      }

      if (algo === "random") {
        return healthy[Math.floor(Math.random() * healthy.length)];
      }

      // IP hash: deterministically map pointer cell to a healthy server
      const cellX = Math.floor(clickX / 44);
      const cellY = Math.floor(clickY / 32);
      const hash = Math.abs((cellX * 37 + cellY * 17 + 11) | 0);
      const preferred = hash % servers.length;
      if (healthy.includes(preferred)) return preferred;
      return healthy[hash % healthy.length];
    };

    const drawScene = (now: number) => {
      if (width <= 0 || height <= 0) return;

      const { w, h, clientX, clientY, serverX, serverYs } = getGeometry();
      const accent = getAlgorithmColor(algorithmRef.current, theme.isDark);
      const neutralDot = `rgba(${theme.inkRgb}, ${theme.isDark ? 0.55 : 0.45})`;
      const neutralLine = `rgba(${theme.inkRgb}, ${theme.isDark ? 0.1 : 0.08})`;
      const trackFill = `rgba(${theme.inkRgb}, ${theme.isDark ? 0.12 : 0.09})`;

      ctx.clearRect(0, 0, w, h);

      // Subtle connecting lines from client to each server
      for (let i = 0; i < 4; i++) {
        const sy = serverYs[i];
        const isFailed = servers[i].failedUntil > now;
        const cx = clientX + (serverX - clientX) * 0.46;
        const cy = clientY + (sy - clientY) * 0.18;

        ctx.beginPath();
        ctx.moveTo(clientX, clientY);
        ctx.quadraticCurveTo(cx, cy, serverX, sy);
        ctx.strokeStyle = isFailed
          ? `rgba(${theme.inkRgb}, 0.04)`
          : neutralLine;
        ctx.lineWidth = 1;
        if (isFailed) ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Click ripples
      for (const r of ripples) {
        const age = (now - r.startTime) / 420;
        if (age >= 0 && age <= 1) {
          ctx.beginPath();
          ctx.arc(r.x, r.y, 4 + age * 14, 0, Math.PI * 2);
          ctx.strokeStyle = r.color;
          ctx.globalAlpha = (1 - age) * 0.35;
          ctx.lineWidth = 1.25;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }

      // Client dot (left)
      const breath = reducedMotion ? 0 : (Math.sin(now * 0.0025) + 1) * 0.5;
      ctx.beginPath();
      ctx.arc(clientX, clientY, 9 + breath * 1.5, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${theme.inkRgb}, ${theme.isDark ? 0.12 : 0.1})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(clientX, clientY, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${theme.inkRgb}, ${theme.isDark ? 0.8 : 0.72})`;
      ctx.fill();

      ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillStyle = theme.textSubtle;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText("client", clientX, clientY + 13);

      // In-flight request packets
      for (const p of packets) {
        const rawT = Math.min(1, Math.max(0, (now - p.startTime) / p.duration));
        const eased = 1 - Math.pow(1 - rawT, 3);
        const sy = serverYs[p.targetIdx];

        let px: number;
        let py: number;
        if (p.rerouteFrom) {
          const cx = p.rerouteFrom.x + (serverX - p.rerouteFrom.x) * 0.5;
          const cy = p.rerouteFrom.y;
          const pt = quadPoint(p.rerouteFrom.x, p.rerouteFrom.y, cx, cy, serverX, sy, eased);
          px = pt.x;
          py = pt.y;
        } else {
          const cx = clientX + (serverX - clientX) * 0.46;
          const cy = clientY + (sy - clientY) * 0.18;
          const pt = quadPoint(clientX, clientY, cx, cy, serverX, sy, eased);
          px = pt.x;
          py = pt.y;
        }

        // Subtle trail dots
        for (let step = 1; step <= 2; step++) {
          const prevT = Math.max(0, rawT - step * 0.07);
          const prevEased = 1 - Math.pow(1 - prevT, 3);
          const startX = p.rerouteFrom ? p.rerouteFrom.x : clientX;
          const startY = p.rerouteFrom ? p.rerouteFrom.y : clientY;
          const cx = p.rerouteFrom
            ? startX + (serverX - startX) * 0.5
            : clientX + (serverX - clientX) * 0.46;
          const cy = p.rerouteFrom
            ? startY
            : clientY + (sy - clientY) * 0.18;
          const trailPt = quadPoint(startX, startY, cx, cy, serverX, sy, prevEased);
          ctx.beginPath();
          ctx.arc(trailPt.x, trailPt.y, 2.5 - step * 0.5, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = 0.32 - step * 0.1;
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }

      // Four server dots + load bars on the right
      const barWidth = 36;
      const barHeight = 4;
      const barX = serverX + 14;

      for (let i = 0; i < 4; i++) {
        const srv = servers[i];
        const sy = serverYs[i];
        const isFailed = srv.failedUntil > now;
        const recentlyHit = !isFailed && now - srv.lastHitAt < 480;

        // Arrival pulse ring
        if (srv.pulse > 0.02 && !reducedMotion) {
          ctx.beginPath();
          ctx.arc(serverX, sy, 6 + (1 - srv.pulse) * 9, 0, Math.PI * 2);
          ctx.strokeStyle = isFailed ? theme.danger : accent;
          ctx.globalAlpha = srv.pulse * 0.45;
          ctx.lineWidth = 1.25;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        // Server dot
        ctx.beginPath();
        ctx.arc(serverX, sy, 5.5, 0, Math.PI * 2);
        if (isFailed) {
          ctx.fillStyle = theme.danger;
        } else if (recentlyHit) {
          ctx.fillStyle = accent;
        } else {
          ctx.fillStyle = neutralDot;
        }
        ctx.fill();

        // Load bar track
        const barY = sy - barHeight / 2;
        ctx.beginPath();
        ctx.roundRect(barX, barY, barWidth, barHeight, 2);
        ctx.fillStyle = trackFill;
        ctx.fill();

        // Load bar fill
        const fillRatio = isFailed ? 0 : Math.min(1, Math.max(0, srv.displayLoad));
        if (fillRatio > 0.01) {
          ctx.beginPath();
          ctx.roundRect(barX, barY, Math.max(3, barWidth * fillRatio), barHeight, 2);
          ctx.fillStyle = recentlyHit
            ? accent
            : `rgba(${theme.inkRgb}, ${theme.isDark ? 0.58 : 0.48})`;
          ctx.fill();
        }

        // Tiny server index / status label
        ctx.font = "9.5px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.fillStyle = isFailed ? theme.danger : theme.textSubtle;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(isFailed ? "down" : `s${i + 1}`, barX + barWidth + 7, sy + 0.5);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
      lastFrameTime = now;

      // Update server active processing & load smoothing
      for (let i = 0; i < servers.length; i++) {
        const srv = servers[i];
        srv.processingUntil = srv.processingUntil.filter((until) => until > now);
        const inFlight = packets.filter((p) => p.targetIdx === i).length;
        const targetLoad =
          srv.failedUntil > now
            ? 0
            : Math.min(1, (srv.processingUntil.length + inFlight * 0.6) / 3.2);
        const speed = targetLoad > srv.displayLoad ? 10 : 3.2;
        srv.displayLoad += (targetLoad - srv.displayLoad) * Math.min(1, dt * speed);
        srv.pulse = Math.max(0, srv.pulse - dt * 2.4);
      }

      // Advance packets and settle arrivals
      let arrivedCount = 0;
      for (let i = packets.length - 1; i >= 0; i--) {
        const p = packets[i];
        if (now - p.startTime >= p.duration) {
          const srv = servers[p.targetIdx];
          if (srv.failedUntil <= now) {
            srv.processingUntil.push(now + 650);
            srv.pulse = 1;
            srv.lastHitAt = now;
            arrivedCount += 1;
          } else {
            // Target failed right at arrival; re-route cleanly
            const { clientX, clientY, serverX, serverYs } = getGeometry();
            const fallback = pickTargetServer(now, clientX, clientY);
            packets.push({
              id: packetIdCounter++,
              startX: serverX,
              startY: serverYs[p.targetIdx],
              targetIdx: fallback,
              startTime: now,
              duration: 240,
              color: p.color,
              rerouteFrom: { x: serverX, y: serverYs[p.targetIdx] },
            });
          }
          packets.splice(i, 1);
        }
      }

      if (arrivedCount > 0) {
        setServedCount((prev) => prev + arrivedCount);
      }

      // Prune finished ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        if (now - ripples[i].startTime > 450) {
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
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height || 170;
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawScene(performance.now());
    };

    fireRequestRef.current = (clickX?: number, clickY?: number) => {
      const now = performance.now();
      const { clientX, clientY, serverX, serverYs } = getGeometry();
      const cx = typeof clickX === "number" ? clickX : clientX;
      const cy = typeof clickY === "number" ? clickY : clientY;

      clickCount += 1;

      // Every 10th click, randomly fail one healthy server for 3 seconds
      if (clickCount % 10 === 0) {
        const healthy = getHealthyIndices(now);
        if (healthy.length > 1) {
          const victim = healthy[Math.floor(Math.random() * healthy.length)];
          servers[victim].failedUntil = now + 3000;
          servers[victim].processingUntil = [];
          servers[victim].displayLoad = 0;

          // Re-route any in-flight packets currently headed to the failed server
          for (const p of packets) {
            if (p.targetIdx === victim) {
              const rawT = Math.min(1, Math.max(0, (now - p.startTime) / p.duration));
              const eased = 1 - Math.pow(1 - rawT, 3);
              const startX = p.rerouteFrom ? p.rerouteFrom.x : clientX;
              const startY = p.rerouteFrom ? p.rerouteFrom.y : clientY;
              const qcx = startX + (serverX - startX) * 0.46;
              const qcy = startY + (serverYs[victim] - startY) * 0.18;
              const currentPt = quadPoint(
                startX,
                startY,
                qcx,
                qcy,
                serverX,
                serverYs[victim],
                eased
              );
              p.rerouteFrom = currentPt;
              p.startTime = now;
              p.duration = 280;
              p.targetIdx = pickTargetServer(now, cx, cy);
            }
          }

          const tid = setTimeout(() => {
            activeTimeouts.delete(tid);
            drawScene(performance.now());
          }, 3040);
          activeTimeouts.add(tid);
        }
      }

      const targetIdx = pickTargetServer(now, cx, cy);
      const color = getAlgorithmColor(algorithmRef.current, theme.isDark);

      if (reducedMotion) {
        // Static update without continuous RAF animation
        servers[targetIdx].processingUntil = servers[targetIdx].processingUntil.filter(
          (u) => u > now
        );
        servers[targetIdx].processingUntil.push(now + 1200);
        servers[targetIdx].displayLoad = Math.min(
          1,
          servers[targetIdx].processingUntil.length / 3
        );
        servers[targetIdx].lastHitAt = now;
        setServedCount((prev) => prev + 1);
        drawScene(now);
        return;
      }

      ripples.push({ x: cx, y: cy, startTime: now, color });
      packets.push({
        id: packetIdCounter++,
        startX: clientX,
        startY: clientY,
        targetIdx,
        startTime: now,
        duration: 380,
        color,
      });

      startLoopIfAllowed();
    };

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
      if (reducedMotion) {
        packets.length = 0;
        ripples.length = 0;
      }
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
      fireRequestRef.current = null;
      if (rafId !== null) cancelAnimationFrame(rafId);
      for (const tid of activeTimeouts) {
        clearTimeout(tid);
      }
      activeTimeouts.clear();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      themeObserver.disconnect();
      motionQuery.removeEventListener("change", handleMotionChange);
      window.removeEventListener("resize", handleWindowResize);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !fireRequestRef.current) return;
    const rect = canvas.getBoundingClientRect();
    fireRequestRef.current(e.clientX - rect.left, e.clientY - rect.top);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fireRequestRef.current?.();
    }
  };

  const controls = (
    <div
      className="flex flex-wrap gap-x-3 gap-y-1.5"
      role="radiogroup"
      aria-label="Load balancing algorithm"
    >
      {ALGORITHMS.map((item) => {
        const active = algorithm === item.id;
        return (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => handleAlgorithmChange(item.id)}
            className={`inline-flex items-center gap-1.5 text-left transition-colors cursor-pointer ${
              active
                ? "text-[var(--color-text)] font-medium"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
            }`}
          >
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0 transition-opacity"
              style={{
                backgroundColor: item.lightColor,
                opacity: active ? 1 : 0.35,
              }}
              aria-hidden="true"
            />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );

  const caption = (
    <>
      <p className="text-[var(--color-text-soft)] tabular-nums">
        {servedCount} requests served
      </p>
      <p className="mt-1">A tiny load balancer. Click to send traffic.</p>
    </>
  );

  return (
    <StageFrame controls={controls} caption={caption}>
      <canvas
        ref={canvasRef}
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onKeyDown={handleKeyDown}
        aria-label="Interactive load balancer stage. Click or press Space to send requests."
        className="block w-full h-full cursor-pointer select-none touch-manipulation"
      />
    </StageFrame>
  );
}

export default LoadBalancerStage;
