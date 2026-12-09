"use client";

import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { StageFrame } from "./StageFrame";

interface LilyPad {
  nx: number;
  ny: number;
  rx: number;
  ry: number;
  notchAngle: number;
  phase: number;
}

interface Frog {
  id: number;
  padIndex: number | null;
  petalId: number | null;
  x: number;
  y: number;
  facing: 1 | -1;
  state: "sitting" | "jumping";
  jumpStart: number;
  jumpDuration: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  targetPadIndex: number | null;
  targetPetalId: number | null;
  cooldownUntil: number;
  nextBlinkAt: number;
  blinkUntil: number;
  breathPhase: number;
  landSquashUntil: number;
}

interface Petal {
  id: number;
  x: number;
  y: number;
  landY: number;
  vx: number;
  vy: number;
  rotation: number;
  rotSpeed: number;
  swayPhase: number;
  size: number;
  state: "falling" | "floating";
  landedAt: number;
  maxFloatMs: number;
  sinkingAt: number | null;
  occupiedByFrogId: number | null;
}

interface Ripple {
  x: number;
  y: number;
  startTime: number;
  duration: number;
  maxRadius: number;
}

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  radius: number;
}

const LILY_PADS: readonly LilyPad[] = [
  { nx: 0.14, ny: 0.58, rx: 30, ry: 17, notchAngle: 0.45, phase: 0.2 },
  { nx: 0.34, ny: 0.35, rx: 27, ry: 15, notchAngle: -0.65, phase: 1.6 },
  { nx: 0.51, ny: 0.67, rx: 32, ry: 18, notchAngle: 2.35, phase: 2.9 },
  { nx: 0.71, ny: 0.37, rx: 28, ry: 16, notchAngle: 1.05, phase: 4.1 },
  { nx: 0.87, ny: 0.61, rx: 30, ry: 17, notchAngle: -2.15, phase: 5.3 },
];

const MAX_PETALS = 8;
const MAX_RIPPLES = 24;
const JUMP_DURATION_MS = 600;
const REDUCED_JUMP_MS = 200;
const COOLDOWN_MS = 400;
const PETAL_LIFETIME_MS = 12000;
const PETAL_SINK_AFTER_VISIT_MS = 2600;
const IDLE_JUMP_MS = 6000;

interface Palette {
  water: string;
  wave: string;
  padFill: string;
  padRim: string;
  padGlow: string;
  frogBody: string;
  frogBelly: string;
  frogEye: string;
  frogPupil: string;
  frogShadow: string;
  petalFill: string;
  petalAccent: string;
  ripple: string;
  firefly: string;
}

const DAY_PALETTE: Palette = {
  water: "#e2f0ee",
  wave: "rgba(38, 98, 96, 0.08)",
  padFill: "#6eb969",
  padRim: "#539a4e",
  padGlow: "rgba(110, 185, 105, 0)",
  frogBody: "#458e44",
  frogBelly: "#84cc7d",
  frogEye: "#f8fbf6",
  frogPupil: "#1a2a1a",
  frogShadow: "rgba(25, 65, 58, 0.18)",
  petalFill: "#f7bad0",
  petalAccent: "#ee9bb9",
  ripple: "rgba(255, 255, 255, 0.72)",
  firefly: "rgba(253, 230, 138, 0)",
};

const NIGHT_PALETTE: Palette = {
  water: "#111c2d",
  wave: "rgba(155, 195, 240, 0.08)",
  padFill: "#254c3d",
  padRim: "#39735b",
  padGlow: "rgba(110, 210, 165, 0.22)",
  frogBody: "#3f7d58",
  frogBelly: "#67a87e",
  frogEye: "#eef5ec",
  frogPupil: "#101b15",
  frogShadow: "rgba(4, 9, 18, 0.4)",
  petalFill: "#f2aec7",
  petalAccent: "#e48eb0",
  ripple: "rgba(175, 215, 255, 0.36)",
  firefly: "rgba(253, 230, 138, 1)",
};

function padCenter(
  pad: LilyPad,
  width: number,
  height: number,
  now: number,
  reducedMotion: boolean
): { x: number; y: number; rx: number; ry: number } {
  const scale = Math.min(1, Math.max(0.72, width / 600));
  const bob = reducedMotion ? 0 : Math.sin(now * 0.0014 + pad.phase) * 2;
  return {
    x: pad.nx * width,
    y: pad.ny * height + bob,
    rx: pad.rx * scale,
    ry: pad.ry * scale,
  };
}

function drawLilyPad(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  notchAngle: number,
  palette: Palette,
  isDark: boolean
) {
  ctx.save();
  ctx.translate(x, y);

  if (isDark) {
    ctx.beginPath();
    ctx.ellipse(0, 0, rx + 3, ry + 2.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = palette.padGlow;
    ctx.fill();
  }

  const gap = 0.34;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.ellipse(0, 0, rx, ry, 0, notchAngle + gap, notchAngle + Math.PI * 2 - gap);
  ctx.closePath();
  ctx.fillStyle = palette.padFill;
  ctx.fill();

  ctx.lineWidth = 1.25;
  ctx.strokeStyle = palette.padRim;
  ctx.stroke();

  // Subtle radial vein lines
  ctx.beginPath();
  ctx.strokeStyle = palette.padRim;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1;
  for (let i = 1; i <= 3; i++) {
    const a = notchAngle + gap + ((Math.PI * 2 - gap * 2) * i) / 4;
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * rx * 0.65, Math.sin(a) * ry * 0.65);
  }
  ctx.stroke();
  ctx.restore();
}

function drawPetal(
  ctx: CanvasRenderingContext2D,
  petal: Petal,
  alpha: number,
  palette: Palette,
  isDark: boolean
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(petal.x, petal.y);
  ctx.rotate(petal.rotation);
  ctx.globalAlpha = alpha;

  const s = petal.size;
  if (isDark) {
    ctx.shadowColor = "rgba(244, 174, 200, 0.45)";
    ctx.shadowBlur = 7;
  }

  // Sakura-style notched petal
  ctx.beginPath();
  ctx.moveTo(0, s * 0.55);
  ctx.bezierCurveTo(-s * 0.85, s * 0.25, -s * 0.75, -s * 0.7, -s * 0.16, -s * 0.52);
  ctx.lineTo(0, -s * 0.25);
  ctx.lineTo(s * 0.16, -s * 0.52);
  ctx.bezierCurveTo(s * 0.75, -s * 0.7, s * 0.85, s * 0.25, 0, s * 0.55);
  ctx.closePath();
  ctx.fillStyle = palette.petalFill;
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = palette.petalAccent;
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.restore();
}

function drawFrog(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  arcOffset: number,
  facing: 1 | -1,
  scaleX: number,
  scaleY: number,
  isJumping: boolean,
  isBlinking: boolean,
  palette: Palette
) {
  // Ground shadow beneath frog (shrinks when high in air)
  const shadowScale = Math.max(0.45, 1 - arcOffset / 65);
  ctx.save();
  ctx.translate(x, y + 6);
  ctx.scale(shadowScale, shadowScale);
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = palette.frogShadow;
  ctx.fill();
  ctx.restore();

  // Frog body raised by arcOffset
  ctx.save();
  ctx.translate(x, y - arcOffset);
  ctx.scale(facing * scaleX, scaleY);

  // Bent back legs (or stretched backward in mid-air)
  ctx.strokeStyle = palette.frogBody;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (isJumping) {
    ctx.moveTo(-6, 3);
    ctx.lineTo(-14, 9);
    ctx.lineTo(-17, 13);
  } else {
    ctx.moveTo(-5, 3);
    ctx.lineTo(-12, 0);
    ctx.lineTo(-9, 6);
  }
  ctx.stroke();

  // Round minimal body
  ctx.beginPath();
  ctx.ellipse(0, 0, 11.5, 9.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = palette.frogBody;
  ctx.fill();

  // Soft lighter belly / throat highlight
  ctx.beginPath();
  ctx.ellipse(2.5, 2, 7.2, 5.4, -0.15, 0, Math.PI * 2);
  ctx.fillStyle = palette.frogBelly;
  ctx.fill();

  // Small front leg
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = palette.frogBody;
  ctx.beginPath();
  if (isJumping) {
    ctx.moveTo(6, 3);
    ctx.lineTo(11, 7);
  } else {
    ctx.moveTo(5, 3);
    ctx.lineTo(8, 8);
    ctx.lineTo(10, 8.5);
  }
  ctx.stroke();

  // Two bulging eyes on top
  const eyeOffsets = [
    { ex: 2.5, ey: -8.5 },
    { ex: 7.5, ey: -7.5 },
  ];

  for (const { ex, ey } of eyeOffsets) {
    ctx.beginPath();
    ctx.arc(ex, ey, 4.1, 0, Math.PI * 2);
    ctx.fillStyle = palette.frogBody;
    ctx.fill();

    if (isBlinking) {
      ctx.beginPath();
      ctx.moveTo(ex - 2.2, ey);
      ctx.lineTo(ex + 2.2, ey);
      ctx.strokeStyle = palette.frogPupil;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(ex + 0.4, ey, 2.7, 0, Math.PI * 2);
      ctx.fillStyle = palette.frogEye;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(ex + 1.1, ey, 1.4, 0, Math.PI * 2);
      ctx.fillStyle = palette.frogPupil;
      ctx.fill();
    }
  }

  // Subtle cute smile
  ctx.beginPath();
  ctx.arc(7.5, -1, 2.5, 0.1, Math.PI * 0.55);
  ctx.strokeStyle = palette.frogPupil;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

export function FrogPondStage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { resolvedTheme } = useTheme();
  const isDarkRef = useRef<boolean>(false);
  const [jumpCount, setJumpCount] = useState<number>(0);

  useEffect(() => {
    isDarkRef.current = resolvedTheme === "dark";
  }, [resolvedTheme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = canvas.clientWidth || 640;
    let height = canvas.clientHeight || 170;
    let dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;

    let isOnScreen = true;
    let isTabVisible = !document.hidden;
    let rafId: number | null = null;
    let lastFrameTime = performance.now();
    let lastInteractionAt = performance.now();
    let lastPetalSpawnAt = performance.now() - 2200;
    let nextPetalId = 1;

    const ripples: Ripple[] = [];
    const petals: Petal[] = [];

    const fireflies: Firefly[] = Array.from({ length: 7 }, (_, i) => ({
      x: ((i * 97 + 40) % 580) + 30,
      y: ((i * 53 + 25) % 120) + 20,
      vx: (i % 2 === 0 ? 1 : -1) * (8 + (i % 3) * 4),
      vy: (i % 3 === 0 ? 1 : -1) * (5 + (i % 2) * 3),
      phase: i * 1.1,
      radius: 1.6 + (i % 2) * 0.7,
    }));

    const initialNow = performance.now();
    const initialPads = [0, 2, 4];
    const frogs: Frog[] = initialPads.map((padIdx, i) => {
      const c = padCenter(LILY_PADS[padIdx], width, height, initialNow, reducedMotion);
      return {
        id: i,
        padIndex: padIdx,
        petalId: null,
        x: c.x,
        y: c.y,
        facing: i === 2 ? -1 : 1,
        state: "sitting",
        jumpStart: 0,
        jumpDuration: JUMP_DURATION_MS,
        fromX: c.x,
        fromY: c.y,
        toX: c.x,
        toY: c.y,
        targetPadIndex: null,
        targetPetalId: null,
        cooldownUntil: 0,
        nextBlinkAt: initialNow + 1800 + i * 1300,
        blinkUntil: 0,
        breathPhase: i * 2.1,
        landSquashUntil: 0,
      };
    });

    const addRipple = (x: number, y: number, now: number, maxRadius = 24) => {
      if (ripples.length >= MAX_RIPPLES) {
        ripples.shift();
      }
      ripples.push({
        x,
        y,
        startTime: now,
        duration: 950,
        maxRadius,
      });
    };

    const spawnFallingPetal = () => {
      if (petals.length >= MAX_PETALS) return;
      const margin = 36;
      const x = margin + Math.random() * Math.max(40, width - margin * 2);
      const landY = 38 + Math.random() * Math.max(40, height - 60);
      petals.push({
        id: nextPetalId++,
        x,
        y: -12,
        landY,
        vx: (Math.random() - 0.5) * 10,
        vy: 15 + Math.random() * 8,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 1.2,
        swayPhase: Math.random() * Math.PI * 2,
        size: 6.5 + Math.random() * 2,
        state: "falling",
        landedAt: 0,
        maxFloatMs: PETAL_LIFETIME_MS,
        sinkingAt: null,
        occupiedByFrogId: null,
      });
    };

    const isPadOccupiedOrTargeted = (padIdx: number) =>
      frogs.some(
        (f) =>
          (f.state === "sitting" && f.padIndex === padIdx) ||
          (f.state === "jumping" && f.targetPadIndex === padIdx)
      );

    const findNearestEmptyPad = (x: number, y: number, now: number): number | null => {
      let bestIdx: number | null = null;
      let bestDist = Infinity;
      for (let i = 0; i < LILY_PADS.length; i++) {
        if (isPadOccupiedOrTargeted(i)) continue;
        const c = padCenter(LILY_PADS[i], width, height, now, reducedMotion);
        const dist = Math.hypot(c.x - x, c.y - y);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      }
      return bestIdx;
    };

    const startJump = (
      frog: Frog,
      destX: number,
      destY: number,
      targetPadIndex: number | null,
      targetPetalId: number | null,
      now: number
    ) => {
      const jumpingCount = frogs.filter((f) => f.state === "jumping").length;
      if (jumpingCount >= 2) return false;

      // Leave previous pad/petal cleanly with a ripple
      addRipple(frog.x, frog.y + 4, now, 20);
      if (frog.petalId !== null) {
        const oldPetal = petals.find((p) => p.id === frog.petalId);
        if (oldPetal) oldPetal.occupiedByFrogId = null;
      }

      frog.padIndex = null;
      frog.petalId = null;
      frog.state = "jumping";
      frog.fromX = frog.x;
      frog.fromY = frog.y;
      frog.toX = destX;
      frog.toY = destY;
      frog.targetPadIndex = targetPadIndex;
      frog.targetPetalId = targetPetalId;
      frog.jumpStart = now;
      frog.jumpDuration = reducedMotion ? REDUCED_JUMP_MS : JUMP_DURATION_MS;
      if (Math.abs(destX - frog.x) > 2) {
        frog.facing = destX >= frog.x ? 1 : -1;
      }

      setJumpCount((c) => c + 1);
      return true;
    };

    const pickEligibleFrog = (targetX: number, targetY: number, now: number): Frog | null => {
      const jumpingCount = frogs.filter((f) => f.state === "jumping").length;
      if (jumpingCount >= 2) return null;

      let best: Frog | null = null;
      let bestDist = Infinity;
      for (const frog of frogs) {
        if (frog.state !== "sitting" || now < frog.cooldownUntil) continue;
        const d = Math.hypot(frog.x - targetX, frog.y - targetY);
        if (d < bestDist) {
          bestDist = d;
          best = frog;
        }
      }
      return best;
    };

    const triggerTargetJump = (
      destX: number,
      destY: number,
      targetPadIndex: number | null,
      targetPetalId: number | null,
      now: number
    ) => {
      const frog = pickEligibleFrog(destX, destY, now);
      if (!frog) return;
      startJump(frog, destX, destY, targetPadIndex, targetPetalId, now);
    };

    const handleHover = (x: number, y: number) => {
      const now = performance.now();
      lastInteractionAt = now;
      const threshold = 42;

      // 1. Check floating unclaimed petals near pointer
      let bestPetal: Petal | null = null;
      let bestPetalDist = threshold;
      for (const petal of petals) {
        if (petal.state !== "floating" || petal.occupiedByFrogId !== null) continue;
        const isTargeted = frogs.some(
          (f) => f.state === "jumping" && f.targetPetalId === petal.id
        );
        if (isTargeted) continue;
        const d = Math.hypot(petal.x - x, petal.y - y);
        if (d < bestPetalDist) {
          bestPetalDist = d;
          bestPetal = petal;
        }
      }

      if (bestPetal) {
        triggerTargetJump(bestPetal.x, bestPetal.y - 2, null, bestPetal.id, now);
        return;
      }

      // 2. Check empty lily pads near pointer
      let bestPadIdx: number | null = null;
      let bestPadDist = threshold;
      for (let i = 0; i < LILY_PADS.length; i++) {
        if (isPadOccupiedOrTargeted(i)) continue;
        const c = padCenter(LILY_PADS[i], width, height, now, reducedMotion);
        const d = Math.hypot(c.x - x, c.y - y);
        if (d < bestPadDist) {
          bestPadDist = d;
          bestPadIdx = i;
        }
      }

      if (bestPadIdx !== null) {
        const c = padCenter(LILY_PADS[bestPadIdx], width, height, now, reducedMotion);
        triggerTargetJump(c.x, c.y - 2, bestPadIdx, null, now);
      }
    };

    const dropPetalAndJump = (x: number, y: number) => {
      const now = performance.now();
      lastInteractionAt = now;

      const clampedX = Math.max(24, Math.min(width - 24, x));
      const clampedY = Math.max(24, Math.min(height - 20, y));

      if (petals.length >= MAX_PETALS) {
        const removableIdx = petals.findIndex(
          (p) =>
            p.occupiedByFrogId === null &&
            !frogs.some((f) => f.state === "jumping" && f.targetPetalId === p.id)
        );
        if (removableIdx !== -1) {
          petals.splice(removableIdx, 1);
        } else {
          petals.shift();
        }
      }

      const petal: Petal = {
        id: nextPetalId++,
        x: clampedX,
        y: clampedY,
        landY: clampedY,
        vx: (Math.random() - 0.5) * 4,
        vy: 0,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: 0,
        swayPhase: Math.random() * Math.PI * 2,
        size: 7.5,
        state: "floating",
        landedAt: now,
        maxFloatMs: PETAL_LIFETIME_MS,
        sinkingAt: null,
        occupiedByFrogId: null,
      };
      petals.push(petal);
      addRipple(clampedX, clampedY, now, 26);

      triggerTargetJump(clampedX, clampedY - 2, null, petal.id, now);
      ensureLoop();
    };

    const updateSize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      width = Math.max(200, canvas.clientWidth || 640);
      height = Math.max(120, canvas.clientHeight || 170);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const now = performance.now();
      for (const frog of frogs) {
        if (frog.state === "sitting" && frog.padIndex !== null) {
          const c = padCenter(LILY_PADS[frog.padIndex], width, height, now, reducedMotion);
          frog.x = c.x;
          frog.y = c.y - 2;
        }
      }
      renderFrame(now);
    };

    const step = (now: number, dtMs: number) => {
      const dt = dtMs / 1000;

      // Spawn falling petals gently in normal motion mode
      if (!reducedMotion && now - lastPetalSpawnAt > 3600 && petals.length < MAX_PETALS) {
        spawnFallingPetal();
        lastPetalSpawnAt = now;
      }

      // Update petals
      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i];
        if (p.state === "falling") {
          p.y += p.vy * dt;
          p.x += (p.vx + Math.sin(now * 0.0022 + p.swayPhase) * 9) * dt;
          p.rotation += p.rotSpeed * dt;
          if (p.y >= p.landY) {
            p.y = p.landY;
            p.state = "floating";
            p.landedAt = now;
            addRipple(p.x, p.y, now, 20);
          }
        } else {
          // Floating petal gently drifts unless a frog is perched on it
          if (p.occupiedByFrogId === null) {
            p.x += Math.sin(now * 0.0011 + p.swayPhase) * 3.5 * dt;
            p.y += Math.cos(now * 0.0014 + p.swayPhase) * 1.4 * dt;
          }

          const expiredByAge = now - p.landedAt > p.maxFloatMs;
          const expiredBySink = p.sinkingAt !== null && now >= p.sinkingAt;
          if (expiredByAge || expiredBySink) {
            // If a frog is sitting on this petal, send it back to nearest empty pad
            if (p.occupiedByFrogId !== null) {
              const rider = frogs.find((f) => f.id === p.occupiedByFrogId);
              if (rider && rider.state === "sitting") {
                const padIdx = findNearestEmptyPad(rider.x, rider.y, now);
                if (padIdx !== null) {
                  const c = padCenter(LILY_PADS[padIdx], width, height, now, reducedMotion);
                  startJump(rider, c.x, c.y - 2, padIdx, null, now);
                }
              }
            }
            addRipple(p.x, p.y, now, 18);
            petals.splice(i, 1);
          }
        }
      }

      // Update frogs
      for (const frog of frogs) {
        if (now >= frog.nextBlinkAt) {
          frog.blinkUntil = now + 135;
          frog.nextBlinkAt = now + 2600 + Math.random() * 3400;
        }

        if (frog.state === "sitting") {
          if (frog.padIndex !== null) {
            const c = padCenter(LILY_PADS[frog.padIndex], width, height, now, reducedMotion);
            frog.x = c.x;
            frog.y = c.y - 2;
          } else if (frog.petalId !== null) {
            const p = petals.find((pt) => pt.id === frog.petalId);
            if (p) {
              frog.x = p.x;
              frog.y = p.y - 2;
            } else {
              const fallbackPad = findNearestEmptyPad(frog.x, frog.y, now);
              if (fallbackPad !== null) {
                const c = padCenter(LILY_PADS[fallbackPad], width, height, now, reducedMotion);
                startJump(frog, c.x, c.y - 2, fallbackPad, null, now);
              }
            }
          }
        } else {
          // Follow moving lily pad or floating petal destination cleanly
          if (frog.targetPadIndex !== null) {
            const c = padCenter(
              LILY_PADS[frog.targetPadIndex],
              width,
              height,
              now,
              reducedMotion
            );
            frog.toX = c.x;
            frog.toY = c.y - 2;
          } else if (frog.targetPetalId !== null) {
            const p = petals.find((pt) => pt.id === frog.targetPetalId);
            if (p) {
              frog.toX = p.x;
              frog.toY = p.y - 2;
            }
          }

          const elapsed = now - frog.jumpStart;
          const progress = Math.min(1, elapsed / frog.jumpDuration);
          frog.x = frog.fromX + (frog.toX - frog.fromX) * progress;
          frog.y = frog.fromY + (frog.toY - frog.fromY) * progress;

          if (progress >= 1) {
            frog.state = "sitting";
            frog.cooldownUntil = now + COOLDOWN_MS;
            frog.landSquashUntil = now + 130;
            addRipple(frog.x, frog.y + 4, now, 26);

            if (frog.targetPadIndex !== null) {
              frog.padIndex = frog.targetPadIndex;
              frog.petalId = null;
            } else if (frog.targetPetalId !== null) {
              const landedPetal = petals.find((pt) => pt.id === frog.targetPetalId);
              if (landedPetal) {
                frog.petalId = landedPetal.id;
                frog.padIndex = null;
                landedPetal.occupiedByFrogId = frog.id;
                landedPetal.sinkingAt = now + PETAL_SINK_AFTER_VISIT_MS;
              } else {
                const fallbackPad = findNearestEmptyPad(frog.x, frog.y, now);
                if (fallbackPad !== null) {
                  frog.padIndex = fallbackPad;
                  const c = padCenter(
                    LILY_PADS[fallbackPad],
                    width,
                    height,
                    now,
                    reducedMotion
                  );
                  frog.x = c.x;
                  frog.y = c.y - 2;
                }
              }
            }
            frog.targetPadIndex = null;
            frog.targetPetalId = null;
          }
        }
      }

      // Prune expired ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        if (now - ripples[i].startTime > ripples[i].duration) {
          ripples.splice(i, 1);
        }
      }

      // Night fireflies
      if (isDarkRef.current && !reducedMotion) {
        for (const ff of fireflies) {
          ff.x += ff.vx * dt;
          ff.y += (ff.vy + Math.sin(now * 0.002 + ff.phase) * 6) * dt;
          if (ff.x < 16) ff.x = width - 16;
          if (ff.x > width - 16) ff.x = 16;
          if (ff.y < 16) ff.y = height - 16;
          if (ff.y > height - 16) ff.y = 16;
        }
      }

      // Idle frog jump after ~6s of inactivity
      if (!reducedMotion && now - lastInteractionAt > IDLE_JUMP_MS) {
        lastInteractionAt = now;
        const sittingFrogs = frogs.filter(
          (f) => f.state === "sitting" && now >= f.cooldownUntil
        );
        const emptyPads: number[] = [];
        for (let i = 0; i < LILY_PADS.length; i++) {
          if (!isPadOccupiedOrTargeted(i)) emptyPads.push(i);
        }
        if (sittingFrogs.length > 0 && emptyPads.length > 0) {
          const chosenFrog =
            sittingFrogs[Math.floor(Math.random() * sittingFrogs.length)];
          const chosenPad =
            emptyPads[Math.floor(Math.random() * emptyPads.length)];
          const c = padCenter(LILY_PADS[chosenPad], width, height, now, reducedMotion);
          startJump(chosenFrog, c.x, c.y - 2, chosenPad, null, now);
        }
      }
    };

    const renderFrame = (now: number) => {
      const isDark = isDarkRef.current;
      const palette = isDark ? NIGHT_PALETTE : DAY_PALETTE;

      // 1. Soft flat pond water
      ctx.fillStyle = palette.water;
      ctx.fillRect(0, 0, width, height);

      // 2. Very faint slow horizontal wave lines
      ctx.strokeStyle = palette.wave;
      ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const y = 26 + i * 31;
        const drift = reducedMotion ? 0 : Math.sin(now * 0.0005 + i * 1.4) * 18;
        ctx.beginPath();
        const startX = 24 + ((i * 83) % 90) + drift;
        ctx.moveTo(startX, y);
        ctx.quadraticCurveTo(
          startX + 42,
          y - 2.5,
          startX + 84,
          y
        );
        ctx.stroke();
      }

      // 3. Expanding ripples
      for (const r of ripples) {
        const t = Math.min(1, (now - r.startTime) / r.duration);
        const radius = 5 + r.maxRadius * (1 - Math.pow(1 - t, 2));
        const alpha = 1 - t;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = palette.ripple;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, radius, radius * 0.56, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 4. Lily pads
      for (let i = 0; i < LILY_PADS.length; i++) {
        const pad = LILY_PADS[i];
        const c = padCenter(pad, width, height, now, reducedMotion);
        drawLilyPad(ctx, c.x, c.y, c.rx, c.ry, pad.notchAngle, palette, isDark);
      }

      // 5. Floating petals on water (under frogs)
      for (const p of petals) {
        if (p.state !== "floating") continue;
        const age = now - p.landedAt;
        const fadeOutStart = p.maxFloatMs - 1500;
        let alpha = 0.92;
        if (age > fadeOutStart) {
          alpha = Math.max(0, 0.92 * (1 - (age - fadeOutStart) / 1500));
        }
        if (p.sinkingAt !== null && p.sinkingAt - now < 700) {
          alpha = Math.min(alpha, Math.max(0.25, (p.sinkingAt - now) / 700));
        }
        drawPetal(ctx, p, alpha, palette, isDark);
      }

      // 6. Frogs (sorted by vertical y so foreground overlaps cleanly)
      const sortedFrogs = [...frogs].sort((a, b) => a.y - b.y);
      for (const frog of sortedFrogs) {
        let arcOffset = 0;
        let scaleX = 1;
        let scaleY = 1;

        if (frog.state === "jumping") {
          const t = Math.min(1, (now - frog.jumpStart) / frog.jumpDuration);
          if (t < 0.14 && !reducedMotion) {
            // Brief takeoff squash
            const s = Math.sin((t / 0.14) * Math.PI);
            scaleX = 1 + 0.18 * s;
            scaleY = 1 - 0.18 * s;
          } else {
            const airT = reducedMotion ? t : (t - 0.14) / 0.86;
            const peak = reducedMotion ? 16 : 36;
            arcOffset = 4 * airT * (1 - airT) * peak;
            if (!reducedMotion) {
              scaleX = 0.92;
              scaleY = 1.12;
            }
          }
        } else if (now < frog.landSquashUntil && !reducedMotion) {
          const lt = 1 - (frog.landSquashUntil - now) / 130;
          const s = Math.sin(lt * Math.PI);
          scaleX = 1 + 0.2 * s;
          scaleY = 1 - 0.18 * s;
        } else if (!reducedMotion) {
          // Gentle breathing: 1.0 -> 1.03
          const breath = 1 + 0.015 * (1 + Math.sin(now * 0.003 + frog.breathPhase));
          scaleX = breath;
          scaleY = breath;
        }

        const isBlinking = now < frog.blinkUntil;
        drawFrog(
          ctx,
          frog.x,
          frog.y,
          arcOffset,
          frog.facing,
          scaleX,
          scaleY,
          frog.state === "jumping",
          isBlinking,
          palette
        );
      }

      // 7. Falling petals (above frogs)
      for (const p of petals) {
        if (p.state !== "falling") continue;
        drawPetal(ctx, p, 0.95, palette, isDark);
      }

      // 8. Night fireflies
      if (isDark) {
        for (const ff of fireflies) {
          const pulse = reducedMotion
            ? 0.55
            : 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(now * 0.0035 + ff.phase));
          ctx.save();
          ctx.globalAlpha = pulse;
          ctx.fillStyle = palette.firefly;
          ctx.shadowColor = "rgba(253, 230, 138, 0.9)";
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(ff.x, ff.y, ff.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    };

    const hasActiveReducedMotionWork = () =>
      frogs.some((f) => f.state === "jumping") || ripples.length > 0;

    const tick = (now: number) => {
      rafId = null;
      if (!isOnScreen || !isTabVisible) return;

      const rawDt = now - lastFrameTime;
      lastFrameTime = now;
      const dtMs = Math.min(50, Math.max(0, rawDt));

      step(now, dtMs);
      renderFrame(now);

      if (!reducedMotion || hasActiveReducedMotionWork()) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const ensureLoop = () => {
      if (!isOnScreen || !isTabVisible) return;
      if (rafId !== null) return;
      lastFrameTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      handleHover(e.clientX - rect.left, e.clientY - rect.top);
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      dropPetalAndJump(e.clientX - rect.left, e.clientY - rect.top);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        dropPetalAndJump(
          width * (0.25 + Math.random() * 0.5),
          height * (0.3 + Math.random() * 0.45)
        );
      }
    };

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && isOnScreen) {
        if (reducedMotion) {
          renderFrame(performance.now());
        } else {
          ensureLoop();
        }
      } else {
        stopLoop();
      }
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        stopLoop();
        renderFrame(performance.now());
      } else {
        ensureLoop();
      }
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isOnScreen = entry ? entry.isIntersecting : true;
        if (isOnScreen && isTabVisible) {
          if (reducedMotion) {
            renderFrame(performance.now());
          } else {
            ensureLoop();
          }
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(canvas);

    const resizeObserver = new ResizeObserver(() => updateSize());
    resizeObserver.observe(canvas);

    const themeObserver = new MutationObserver(() => {
      isDarkRef.current = document.documentElement.classList.contains("dark");
      renderFrame(performance.now());
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("keydown", onKeyDown);
    document.addEventListener("visibilitychange", onVisibilityChange);
    motionQuery.addEventListener("change", onMotionChange);

    updateSize();
    if (!reducedMotion) {
      ensureLoop();
    } else {
      renderFrame(performance.now());
    }

    return () => {
      stopLoop();
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  const caption = (
    <div>
      <p className="font-mono text-[0.78rem] text-[var(--color-text)] tabular-nums">
        {jumpCount} {jumpCount === 1 ? "jump" : "jumps"}
      </p>
      <p className="mt-1">Hover over the pond. The frogs will find you.</p>
    </div>
  );

  return (
    <StageFrame caption={caption}>
      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="img"
        aria-label="Interactive pond with frogs"
        aria-describedby="frog-pond-description"
        className="block w-full h-full cursor-pointer touch-manipulation"
      />
      <p id="frog-pond-description" className="sr-only">
        An interactive pond with three frogs sitting on lily pads and falling sakura
        petals. Hover near a petal or an empty lily pad, or click or tap anywhere on
        the water to drop a petal and watch the nearest frog jump to it.
      </p>
    </StageFrame>
  );
}

export default FrogPondStage;
