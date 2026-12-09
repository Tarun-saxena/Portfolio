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
  hasLotusBud?: boolean;
}

type FrogState = "sitting" | "startled" | "jumping" | "floating" | "swimming";

interface Frog {
  id: number;
  padIndex: number | null;
  x: number;
  y: number;
  facing: 1 | -1;
  state: FrogState;
  stateStart: number;
  jumpDuration: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  targetPadIndex: number | null;
  queuedPads: number[];
  targetPetalId: number | null;
  targetFoodId: number | null;
  cooldownUntil: number;
  startleCooldownUntil: number;
  floatUntil: number;
  lastSwimRippleAt: number;
  nextBlinkAt: number;
  blinkUntil: number;
  breathPhase: number;
  landSquashUntil: number;
  pupilX: number;
  pupilY: number;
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
  state: "falling" | "floating" | "sinking";
  landedAt: number;
  sinkStartAt: number;
  maxFloatMs: number;
}

interface FoodPellet {
  id: number;
  x: number;
  y: number;
  radius: number;
  swayPhase: number;
  createdAt: number;
  maxAgeMs: number;
  eatenAt: number | null;
}

interface Ripple {
  x: number;
  y: number;
  startTime: number;
  duration: number;
  maxRadius: number;
}

interface Bubble {
  x: number;
  y: number;
  vy: number;
  radius: number;
  startTime: number;
  duration: number;
  phase: number;
}

interface Sparkle {
  nx: number;
  ny: number;
  phase: number;
  speed: number;
  size: number;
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
  { nx: 0.11, ny: 0.34, rx: 25, ry: 14, notchAngle: 0.55, phase: 0.2 },
  { nx: 0.16, ny: 0.71, rx: 30, ry: 17, notchAngle: -0.9, phase: 1.1, hasLotusBud: true },
  { nx: 0.31, ny: 0.44, rx: 27, ry: 15, notchAngle: 2.2, phase: 2.0 },
  { nx: 0.42, ny: 0.77, rx: 24, ry: 14, notchAngle: -2.4, phase: 2.8 },
  { nx: 0.52, ny: 0.27, rx: 26, ry: 15, notchAngle: 1.15, phase: 3.6, hasLotusBud: true },
  { nx: 0.58, ny: 0.62, rx: 31, ry: 18, notchAngle: -0.45, phase: 4.3 },
  { nx: 0.73, ny: 0.33, rx: 28, ry: 16, notchAngle: 2.75, phase: 5.0 },
  { nx: 0.79, ny: 0.74, rx: 25, ry: 14, notchAngle: 0.25, phase: 5.7, hasLotusBud: true },
  { nx: 0.89, ny: 0.49, rx: 29, ry: 16, notchAngle: -1.85, phase: 6.4 },
];

const SPARKLES: readonly Sparkle[] = [
  { nx: 0.22, ny: 0.24, phase: 0.3, speed: 1.4, size: 2.2 },
  { nx: 0.45, ny: 0.50, phase: 1.9, speed: 1.1, size: 1.8 },
  { nx: 0.64, ny: 0.22, phase: 3.2, speed: 1.6, size: 2.4 },
  { nx: 0.78, ny: 0.82, phase: 4.7, speed: 1.25, size: 2.0 },
  { nx: 0.26, ny: 0.83, phase: 5.5, speed: 1.5, size: 1.9 },
];

const MAX_PETALS = 8;
const MAX_FOOD = 12;
const MAX_RIPPLES = 30;
const MAX_BUBBLES = 18;
const JUMP_DURATION_MS = 580;
const REDUCED_JUMP_MS = 200;
const STARTLE_MOMENT_MS = 140;
const CURSOR_AVOID_PAD_RADIUS = 58;
const STARTLE_RADIUS = 50;
const STARTLE_COOLDOWN_MS = 1200;
const COOLDOWN_MS = 380;
const SWIM_DURATION_MS = 620;
const PETAL_LIFETIME_MS = 12000;
const FOOD_LIFETIME_MS = 16000;
const IDLE_JUMP_MS = 6000;

interface Palette {
  waterTop: string;
  waterBottom: string;
  waterLightPatch: string;
  vignetteEdge: string;
  wave: string;
  sparkle: string;
  padCenter: string;
  padEdge: string;
  padRim: string;
  padVein: string;
  padHighlight: string;
  padShadow: string;
  padGlow: string;
  lotusBase: string;
  lotusTip: string;
  frogLight: string;
  frogDark: string;
  frogSpot: string;
  frogBelly: string;
  frogEye: string;
  frogPupil: string;
  frogShadow: string;
  petalFill: string;
  petalVein: string;
  petalShadow: string;
  foodFill: string;
  foodRim: string;
  foodHighlight: string;
  ripple: string;
  bubble: string;
  firefly: string;
}

const DAY_PALETTE: Palette = {
  waterTop: "#dff1ee",
  waterBottom: "#c9e6e2",
  waterLightPatch: "rgba(255, 255, 255, 0.28)",
  vignetteEdge: "rgba(38, 92, 88, 0.14)",
  wave: "rgba(42, 108, 104, 0.11)",
  sparkle: "rgba(255, 255, 255, 0.85)",
  padCenter: "#6bbf6a",
  padEdge: "#4a9d54",
  padRim: "#3c8446",
  padVein: "rgba(42, 102, 50, 0.34)",
  padHighlight: "rgba(220, 250, 210, 0.35)",
  padShadow: "rgba(22, 68, 62, 0.18)",
  padGlow: "rgba(107, 191, 106, 0)",
  lotusBase: "#f497b6",
  lotusTip: "#fbd2e0",
  frogLight: "#7ccf6e",
  frogDark: "#4fae5a",
  frogSpot: "#3c8f46",
  frogBelly: "#b6e8a6",
  frogEye: "#fbfdf9",
  frogPupil: "#182618",
  frogShadow: "rgba(24, 62, 42, 0.22)",
  petalFill: "#f8bfd3",
  petalVein: "rgba(255, 240, 246, 0.72)",
  petalShadow: "rgba(28, 76, 70, 0.16)",
  foodFill: "#e6b450",
  foodRim: "#c28f2e",
  foodHighlight: "#fae3a2",
  ripple: "rgba(255, 255, 255, 0.75)",
  bubble: "rgba(255, 255, 255, 0.78)",
  firefly: "rgba(253, 230, 138, 0)",
};

const NIGHT_PALETTE: Palette = {
  waterTop: "#0f1a2e",
  waterBottom: "#16243d",
  waterLightPatch: "rgba(120, 170, 235, 0.08)",
  vignetteEdge: "rgba(4, 8, 18, 0.42)",
  wave: "rgba(155, 195, 245, 0.09)",
  sparkle: "rgba(205, 228, 255, 0.68)",
  padCenter: "#2d6b57",
  padEdge: "#245647",
  padRim: "#1b4337",
  padVein: "rgba(130, 210, 180, 0.22)",
  padHighlight: "rgba(150, 230, 195, 0.18)",
  padShadow: "rgba(3, 8, 18, 0.42)",
  padGlow: "rgba(110, 215, 175, 0.22)",
  lotusBase: "#d67ca0",
  lotusTip: "#f2bdd2",
  frogLight: "#639f6b",
  frogDark: "#40774e",
  frogSpot: "#2f5d3c",
  frogBelly: "#8fc293",
  frogEye: "#edf5ec",
  frogPupil: "#0f1914",
  frogShadow: "rgba(3, 9, 16, 0.45)",
  petalFill: "#e9a5c0",
  petalVein: "rgba(255, 228, 240, 0.55)",
  petalShadow: "rgba(3, 8, 18, 0.35)",
  foodFill: "#ebb85b",
  foodRim: "#b5832b",
  foodHighlight: "#fbe6ad",
  ripple: "rgba(175, 215, 255, 0.38)",
  bubble: "rgba(190, 225, 255, 0.55)",
  firefly: "rgba(253, 230, 138, 1)",
};

interface PadSprite {
  canvas: HTMLCanvasElement;
  logicalW: number;
  logicalH: number;
}

interface FrogSprite {
  canvas: HTMLCanvasElement;
  logicalW: number;
  logicalH: number;
}

interface SpriteCache {
  isDark: boolean;
  dpr: number;
  padScale: number;
  pads: PadSprite[];
  frogSit: FrogSprite;
  frogJump: FrogSprite;
}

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

function createPadSprite(
  pad: LilyPad,
  scale: number,
  dpr: number,
  palette: Palette,
  isDark: boolean
): PadSprite {
  const rx = pad.rx * scale;
  const ry = pad.ry * scale;
  const margin = 12;
  const logicalW = Math.ceil((rx + margin) * 2);
  const logicalH = Math.ceil((ry + margin) * 2);

  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(logicalW * dpr);
  canvas.height = Math.ceil(logicalH * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return { canvas, logicalW, logicalH };

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cx = logicalW / 2;
  const cy = logicalH / 2;
  ctx.translate(cx, cy);

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(1, 3, rx + 2.5, ry + 2, 0, 0, Math.PI * 2);
  ctx.fillStyle = palette.padShadow;
  ctx.fill();
  ctx.restore();

  if (isDark) {
    ctx.beginPath();
    ctx.ellipse(0, 0, rx + 4, ry + 3.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = palette.padGlow;
    ctx.fill();
  }

  const gap = 0.34;
  const grad = ctx.createRadialGradient(-rx * 0.15, -ry * 0.15, rx * 0.1, 0, 0, rx);
  grad.addColorStop(0, palette.padCenter);
  grad.addColorStop(1, palette.padEdge);

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.ellipse(0, 0, rx, ry, 0, pad.notchAngle + gap, pad.notchAngle + Math.PI * 2 - gap);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = 1.25;
  ctx.strokeStyle = palette.padRim;
  ctx.stroke();

  ctx.save();
  ctx.strokeStyle = palette.padVein;
  ctx.lineWidth = 0.9;
  const veinCount = 7;
  for (let i = 1; i <= veinCount; i++) {
    const a =
      pad.notchAngle +
      gap +
      ((Math.PI * 2 - gap * 2) * i) / (veinCount + 1);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(
      Math.cos(a + 0.08) * rx * 0.42,
      Math.sin(a + 0.08) * ry * 0.42,
      Math.cos(a) * rx * 0.84,
      Math.sin(a) * ry * 0.84
    );
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = palette.padHighlight;
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.ellipse(0, 0, rx * 0.78, ry * 0.76, 0, Math.PI * 1.12, Math.PI * 1.52);
  ctx.stroke();
  ctx.restore();

  if (pad.hasLotusBud) {
    const bx = -rx * 0.44;
    const by = -ry * 0.24;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(-0.2);

    ctx.beginPath();
    ctx.ellipse(0.5, 2, 4.5, 2.2, 0, 0, Math.PI * 2);
    ctx.fillStyle = palette.padShadow;
    ctx.fill();

    const budGrad = ctx.createLinearGradient(0, 2, 0, -7);
    budGrad.addColorStop(0, palette.lotusBase);
    budGrad.addColorStop(1, palette.lotusTip);

    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(-5, -1, -2.2, -5.5);
    ctx.quadraticCurveTo(0, -8, 2.2, -5.5);
    ctx.quadraticCurveTo(5, -1, 0, 2);
    ctx.closePath();
    ctx.fillStyle = budGrad;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, 1.5);
    ctx.quadraticCurveTo(-2.5, -2.5, 0, -6.8);
    ctx.quadraticCurveTo(2.5, -2.5, 0, 1.5);
    ctx.fillStyle = palette.lotusTip;
    ctx.fill();
    ctx.restore();
  }

  return { canvas, logicalW, logicalH };
}

function createFrogBodySprite(
  jumping: boolean,
  dpr: number,
  palette: Palette
): FrogSprite {
  const logicalW = 48;
  const logicalH = 42;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(logicalW * dpr);
  canvas.height = Math.ceil(logicalH * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return { canvas, logicalW, logicalH };

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.translate(logicalW / 2, logicalH / 2 + 2);

  ctx.save();
  ctx.strokeStyle = palette.frogDark;
  ctx.fillStyle = palette.frogDark;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = 3.2;
  if (jumping) {
    ctx.beginPath();
    ctx.moveTo(-6, 3);
    ctx.lineTo(-14, 8.5);
    ctx.lineTo(-18, 12);
    ctx.stroke();
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-18, 12);
    ctx.lineTo(-20.5, 11);
    ctx.moveTo(-18, 12);
    ctx.lineTo(-20, 13.5);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.ellipse(-8.5, 3.5, 5.2, 3.5, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-11.5, 2.5);
    ctx.lineTo(-9, 7.5);
    ctx.lineTo(-6, 7.8);
    ctx.stroke();
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-6, 7.8);
    ctx.lineTo(-4.2, 7.2);
    ctx.moveTo(-6, 7.8);
    ctx.lineTo(-4.4, 8.8);
    ctx.stroke();
  }
  ctx.restore();

  const bodyGrad = ctx.createRadialGradient(2, -3, 2, 0, 0, 14);
  bodyGrad.addColorStop(0, palette.frogLight);
  bodyGrad.addColorStop(1, palette.frogDark);

  ctx.beginPath();
  ctx.ellipse(0, 0, 12.5, 10, 0, 0, Math.PI * 2);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(3.5, 2.4, 7.6, 5.6, -0.1, 0, Math.PI * 2);
  ctx.fillStyle = palette.frogBelly;
  ctx.fill();

  ctx.fillStyle = palette.frogSpot;
  ctx.globalAlpha = 0.65;
  const spots = [
    { x: -6.5, y: -3.5, r: 1.7 },
    { x: -3.2, y: -5.2, r: 1.3 },
    { x: -8.2, y: -0.5, r: 1.2 },
    { x: -4.2, y: -1.4, r: 1.5 },
  ];
  for (const s of spots) {
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.strokeStyle = palette.frogDark;
  ctx.lineCap = "round";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  if (jumping) {
    ctx.moveTo(6.5, 3);
    ctx.lineTo(11.5, 6.5);
  } else {
    ctx.moveTo(5.5, 3);
    ctx.lineTo(8, 8);
    ctx.lineTo(10.5, 8.2);
  }
  ctx.stroke();

  ctx.fillStyle = palette.frogLight;
  ctx.beginPath();
  ctx.arc(2.5, -8.5, 4.4, 0, Math.PI * 2);
  ctx.arc(8, -7.4, 4.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(8.2, -0.8, 2.6, 0.15, Math.PI * 0.6);
  ctx.strokeStyle = palette.frogPupil;
  ctx.lineWidth = 1.05;
  ctx.stroke();

  return { canvas, logicalW, logicalH };
}

function buildSpriteCache(
  dpr: number,
  padScale: number,
  isDark: boolean
): SpriteCache {
  const palette = isDark ? NIGHT_PALETTE : DAY_PALETTE;
  return {
    isDark,
    dpr,
    padScale,
    pads: LILY_PADS.map((p) => createPadSprite(p, padScale, dpr, palette, isDark)),
    frogSit: createFrogBodySprite(false, dpr, palette),
    frogJump: createFrogBodySprite(true, dpr, palette),
  };
}

function drawPetal(
  ctx: CanvasRenderingContext2D,
  petal: Petal,
  alpha: number,
  scale: number,
  palette: Palette,
  isDark: boolean
) {
  if (alpha <= 0.01 || scale <= 0.05) return;
  ctx.save();
  ctx.translate(petal.x, petal.y);
  ctx.globalAlpha = alpha;

  if (petal.state !== "falling") {
    ctx.save();
    ctx.translate(1, 2.5);
    ctx.rotate(petal.rotation);
    ctx.scale(scale, scale);
    ctx.beginPath();
    const s = petal.size;
    ctx.moveTo(0, s * 0.6);
    ctx.bezierCurveTo(-s * 0.9, s * 0.2, -s * 0.85, -s * 0.72, -s * 0.16, -s * 0.45);
    ctx.quadraticCurveTo(0, -s * 0.25, s * 0.16, -s * 0.45);
    ctx.bezierCurveTo(s * 0.85, -s * 0.72, s * 0.9, s * 0.2, 0, s * 0.6);
    ctx.fillStyle = palette.petalShadow;
    ctx.fill();
    ctx.restore();
  }

  ctx.rotate(petal.rotation);
  ctx.scale(scale, scale);

  const s = petal.size;
  if (isDark) {
    ctx.shadowColor = "rgba(244, 174, 200, 0.45)";
    ctx.shadowBlur = 7;
  }

  ctx.beginPath();
  ctx.moveTo(0, s * 0.6);
  ctx.bezierCurveTo(-s * 0.92, s * 0.22, -s * 0.88, -s * 0.72, -s * 0.14, -s * 0.44);
  ctx.quadraticCurveTo(0, -s * 0.22, s * 0.14, -s * 0.44);
  ctx.bezierCurveTo(s * 0.88, -s * 0.72, s * 0.92, s * 0.22, 0, s * 0.6);
  ctx.closePath();
  ctx.fillStyle = palette.petalFill;
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.42);
  ctx.quadraticCurveTo(s * 0.06, 0, 0, -s * 0.22);
  ctx.strokeStyle = palette.petalVein;
  ctx.lineWidth = 0.9;
  ctx.stroke();

  ctx.restore();
}

function drawFoodPellet(
  ctx: CanvasRenderingContext2D,
  food: FoodPellet,
  alpha: number,
  scale: number,
  palette: Palette
) {
  if (alpha <= 0.02 || scale <= 0.05) return;
  ctx.save();
  ctx.translate(food.x, food.y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  // Water shadow
  ctx.beginPath();
  ctx.ellipse(0.6, 1.8, food.radius + 0.6, food.radius * 0.6, 0, 0, Math.PI * 2);
  ctx.fillStyle = palette.petalShadow;
  ctx.fill();

  // Golden food crumb
  ctx.beginPath();
  ctx.arc(0, 0, food.radius, 0, Math.PI * 2);
  ctx.fillStyle = palette.foodFill;
  ctx.fill();
  ctx.lineWidth = 0.8;
  ctx.strokeStyle = palette.foodRim;
  ctx.stroke();

  // Tiny highlight
  ctx.beginPath();
  ctx.arc(-food.radius * 0.3, -food.radius * 0.3, food.radius * 0.32, 0, Math.PI * 2);
  ctx.fillStyle = palette.foodHighlight;
  ctx.fill();

  ctx.restore();
}

function drawFrogDynamic(
  ctx: CanvasRenderingContext2D,
  frog: Frog,
  sprite: FrogSprite,
  arcOffset: number,
  scaleX: number,
  scaleY: number,
  isBlinking: boolean,
  isStartled: boolean,
  palette: Palette
) {
  if (frog.state === "floating" || frog.state === "swimming") {
    ctx.save();
    ctx.translate(frog.x, frog.y);
    ctx.scale(frog.facing, 1);

    ctx.beginPath();
    ctx.ellipse(0, 2, 10, 4, 0, 0, Math.PI * 2);
    ctx.strokeStyle = palette.ripple;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(2, 0.5, 8.5, 4.2, 0, Math.PI, Math.PI * 2);
    ctx.fillStyle = palette.frogDark;
    ctx.fill();

    const eyePositions = [
      { ex: -1.5, ey: -2.2 },
      { ex: 4.5, ey: -1.6 },
    ];
    for (const { ex, ey } of eyePositions) {
      ctx.beginPath();
      ctx.arc(ex, ey, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = palette.frogLight;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(ex + 0.3, ey, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = palette.frogEye;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(
        ex + 0.6 + frog.pupilX * frog.facing,
        ey + frog.pupilY,
        1.3,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = palette.frogPupil;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(ex + 0.1, ey - 0.8, 0.65, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
    }

    ctx.fillStyle = palette.frogPupil;
    ctx.beginPath();
    ctx.arc(8.5, 0.2, 0.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  const shadowScale = Math.max(0.42, 1 - arcOffset / 64);
  ctx.save();
  ctx.translate(frog.x, frog.y + 7);
  ctx.scale(shadowScale, shadowScale);
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 5.2, 0, 0, Math.PI * 2);
  ctx.fillStyle = palette.frogShadow;
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(frog.x, frog.y - arcOffset);
  ctx.scale(frog.facing * scaleX, scaleY);

  ctx.drawImage(
    sprite.canvas,
    -sprite.logicalW / 2,
    -sprite.logicalH / 2 - 2,
    sprite.logicalW,
    sprite.logicalH
  );

  const eyeCenters = [
    { ex: 2.5, ey: -8.5 },
    { ex: 8, ey: -7.4 },
  ];

  const eyeR = isStartled ? 3.5 : 2.9;
  const pupilR = isStartled ? 1.05 : 1.4;
  const localPupilX = frog.pupilX * frog.facing;
  const localPupilY = frog.pupilY;

  for (const { ex, ey } of eyeCenters) {
    if (isBlinking && !isStartled) {
      ctx.beginPath();
      ctx.moveTo(ex - 2.3, ey);
      ctx.lineTo(ex + 2.3, ey);
      ctx.strokeStyle = palette.frogPupil;
      ctx.lineWidth = 1.4;
      ctx.lineCap = "round";
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(ex + 0.3, ey, eyeR, 0, Math.PI * 2);
      ctx.fillStyle = palette.frogEye;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(ex + 0.6 + localPupilX, ey + localPupilY, pupilR, 0, Math.PI * 2);
      ctx.fillStyle = palette.frogPupil;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(ex - 0.1, ey - 1.0, 0.75, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
    }
  }

  if (isStartled) {
    ctx.save();
    ctx.scale(frog.facing, 1);
    ctx.strokeStyle = palette.frogPupil;
    ctx.lineWidth = 1.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -17);
    ctx.lineTo(0, -14);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -12.2, 0.8, 0, Math.PI * 2);
    ctx.fillStyle = palette.frogPupil;
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

export function FrogPondStage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { resolvedTheme } = useTheme();
  const isDarkRef = useRef<boolean>(false);
  const [jumpCount, setJumpCount] = useState<number>(0);
  const [splashCount, setSplashCount] = useState<number>(0);

  useEffect(() => {
    isDarkRef.current = resolvedTheme === "dark";
  }, [resolvedTheme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = canvas.clientWidth || 640;
    let height = canvas.clientHeight || 200;
    let dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;

    let isOnScreen = true;
    let isTabVisible = !document.hidden;
    let rafId: number | null = null;
    let lastFrameTime = performance.now();
    let lastInteractionAt = performance.now();
    let lastPetalSpawnAt = performance.now() - 2200;
    let nextEntityId = 1;
    let audioCtx: AudioContext | null = null;

    const getAudioCtx = (): AudioContext | null => {
      try {
        if (reducedMotion) return null;
        const AudioCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtor) return null;
        if (!audioCtx) {
          audioCtx = new AudioCtor();
        }
        return audioCtx;
      } catch {
        return null;
      }
    };

    const unlockAudio = () => {
      const ctxAudio = getAudioCtx();
      if (ctxAudio && ctxAudio.state === "suspended") {
        void ctxAudio.resume();
      }
    };

    const playSplashSound = () => {
      try {
        const ctxAudio = getAudioCtx();
        if (!ctxAudio || ctxAudio.state !== "running") return;

        const nowAudio = ctxAudio.currentTime;

        // Soft water-drop "plop" (quick upward pitch sweep)
        const osc = ctxAudio.createOscillator();
        const oscGain = ctxAudio.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(240 + Math.random() * 40, nowAudio);
        osc.frequency.exponentialRampToValueAtTime(540, nowAudio + 0.05);
        oscGain.gain.setValueAtTime(0.0001, nowAudio);
        oscGain.gain.linearRampToValueAtTime(0.035, nowAudio + 0.008);
        oscGain.gain.exponentialRampToValueAtTime(0.0001, nowAudio + 0.065);
        osc.connect(oscGain);
        oscGain.connect(ctxAudio.destination);
        osc.start(nowAudio);
        osc.stop(nowAudio + 0.07);

        // Tiny filtered splash tail
        const bufferSize = Math.floor(ctxAudio.sampleRate * 0.045);
        const noiseBuffer = ctxAudio.createBuffer(1, bufferSize, ctxAudio.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }
        const noise = ctxAudio.createBufferSource();
        noise.buffer = noiseBuffer;
        const filter = ctxAudio.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(1150, nowAudio);
        filter.Q.setValueAtTime(1.8, nowAudio);
        const noiseGain = ctxAudio.createGain();
        noiseGain.gain.setValueAtTime(0.015, nowAudio);
        noiseGain.gain.exponentialRampToValueAtTime(0.0001, nowAudio + 0.045);
        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(ctxAudio.destination);
        noise.start(nowAudio);
      } catch {
        // Audio should never interrupt pond animation
      }
    };

    let pointerOnStage = false;
    let pointerX = width / 2;
    let pointerY = height / 2;

    let spriteCache: SpriteCache = buildSpriteCache(
      dpr,
      Math.min(1, Math.max(0.72, width / 600)),
      isDarkRef.current
    );

    const ripples: Ripple[] = [];
    const bubbles: Bubble[] = [];
    const petals: Petal[] = [];
    const foods: FoodPellet[] = [];

    const fireflies: Firefly[] = Array.from({ length: 7 }, (_, i) => ({
      x: ((i * 97 + 40) % 580) + 30,
      y: ((i * 53 + 25) % 145) + 22,
      vx: (i % 2 === 0 ? 1 : -1) * (8 + (i % 3) * 4),
      vy: (i % 3 === 0 ? 1 : -1) * (5 + (i % 2) * 3),
      phase: i * 1.1,
      radius: 1.6 + (i % 2) * 0.7,
    }));

    const initialNow = performance.now();
    const initialPads = [1, 4, 6];
    const frogs: Frog[] = initialPads.map((padIdx, i) => {
      const c = padCenter(LILY_PADS[padIdx], width, height, initialNow, reducedMotion);
      return {
        id: i,
        padIndex: padIdx,
        x: c.x,
        y: c.y - 2,
        facing: i === 2 ? -1 : 1,
        state: "sitting",
        stateStart: 0,
        jumpDuration: JUMP_DURATION_MS,
        fromX: c.x,
        fromY: c.y - 2,
        toX: c.x,
        toY: c.y - 2,
        targetPadIndex: null,
        queuedPads: [],
        targetPetalId: null,
        targetFoodId: null,
        cooldownUntil: 0,
        startleCooldownUntil: 0,
        floatUntil: 0,
        lastSwimRippleAt: 0,
        nextBlinkAt: initialNow + 1800 + i * 1300,
        blinkUntil: 0,
        breathPhase: i * 2.1,
        landSquashUntil: 0,
        pupilX: 0,
        pupilY: 0,
      };
    });

    const ensureSpriteCache = () => {
      const currentScale = Math.min(1, Math.max(0.72, width / 600));
      const isDark = isDarkRef.current;
      if (
        spriteCache.isDark !== isDark ||
        spriteCache.dpr !== dpr ||
        Math.abs(spriteCache.padScale - currentScale) > 0.01
      ) {
        spriteCache = buildSpriteCache(dpr, currentScale, isDark);
      }
    };

    const addRipple = (
      x: number,
      y: number,
      now: number,
      maxRadius = 24,
      duration = 950
    ) => {
      if (ripples.length >= MAX_RIPPLES) {
        ripples.shift();
      }
      ripples.push({ x, y, startTime: now, duration, maxRadius });
    };

    const addSplashBubbles = (x: number, y: number, now: number) => {
      playSplashSound();
      for (let i = 0; i < 4; i++) {
        if (bubbles.length >= MAX_BUBBLES) {
          bubbles.shift();
        }
        bubbles.push({
          x: x + (Math.random() - 0.5) * 18,
          y: y + (Math.random() - 0.5) * 6,
          vy: 14 + Math.random() * 12,
          radius: 1.5 + Math.random() * 1.7,
          startTime: now + i * 70,
          duration: 750 + Math.random() * 250,
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    const spawnFallingPetal = () => {
      if (petals.length >= MAX_PETALS) return;
      const margin = 36;
      const x = margin + Math.random() * Math.max(40, width - margin * 2);
      const landY = 36 + Math.random() * Math.max(40, height - 56);
      petals.push({
        id: nextEntityId++,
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
        sinkStartAt: 0,
        maxFloatMs: PETAL_LIFETIME_MS,
      });
    };

    const isPadReserved = (padIdx: number, ignoreFrogId?: number) =>
      frogs.some(
        (f) =>
          f.id !== ignoreFrogId &&
          ((f.state === "sitting" && f.padIndex === padIdx) ||
            (f.state === "startled" &&
              (f.padIndex === padIdx || f.targetPadIndex === padIdx)) ||
            ((f.state === "jumping" || f.state === "swimming") &&
              f.targetPadIndex === padIdx))
      );

    // Prevent frogs from landing on whichever leaf the visitor's cursor is hovering on
    const isPadNearCursor = (padIdx: number, now: number) => {
      if (!pointerOnStage) return false;
      const c = padCenter(LILY_PADS[padIdx], width, height, now, reducedMotion);
      return Math.hypot(c.x - pointerX, c.y - pointerY) < CURSOR_AVOID_PAD_RADIUS;
    };

    const findEmptyPad = (
      refX: number,
      refY: number,
      now: number,
      mode: "nearest" | "farthest" | "random",
      ignoreFrogId?: number,
      avoidCursor = true
    ): number | null => {
      const collect = (respectCursor: boolean) => {
        const list: { idx: number; dist: number }[] = [];
        for (let i = 0; i < LILY_PADS.length; i++) {
          if (isPadReserved(i, ignoreFrogId)) continue;
          if (respectCursor && isPadNearCursor(i, now)) continue;
          const c = padCenter(LILY_PADS[i], width, height, now, reducedMotion);
          list.push({ idx: i, dist: Math.hypot(c.x - refX, c.y - refY) });
        }
        return list;
      };

      let candidates = collect(avoidCursor);
      if (candidates.length === 0 && avoidCursor) {
        candidates = collect(false);
      }
      if (candidates.length === 0) return null;

      if (mode === "random") {
        return candidates[Math.floor(Math.random() * candidates.length)].idx;
      }
      candidates.sort((a, b) =>
        mode === "nearest" ? a.dist - b.dist : b.dist - a.dist
      );
      return candidates[0].idx;
    };

    const findSteppingPath = (
      fromX: number,
      fromY: number,
      destPadIdx: number,
      now: number,
      frogId: number
    ): number[] => {
      const maxHop = Math.max(150, width * 0.36);
      const destCenter = padCenter(
        LILY_PADS[destPadIdx],
        width,
        height,
        now,
        reducedMotion
      );
      if (Math.hypot(destCenter.x - fromX, destCenter.y - fromY) <= maxHop) {
        return [destPadIdx];
      }

      // BFS over empty, cursor-safe pads for natural leaf-by-leaf stepping
      const visited = new Set<number>();
      const queue: { idx: number; path: number[] }[] = [];

      const centers = LILY_PADS.map((p) =>
        padCenter(p, width, height, now, reducedMotion)
      );

      for (let i = 0; i < LILY_PADS.length; i++) {
        if (isPadReserved(i, frogId) || isPadNearCursor(i, now)) continue;
        if (Math.hypot(centers[i].x - fromX, centers[i].y - fromY) <= maxHop) {
          if (i === destPadIdx) return [destPadIdx];
          visited.add(i);
          queue.push({ idx: i, path: [i] });
        }
      }

      while (queue.length > 0) {
        const current = queue.shift()!;
        const c = centers[current.idx];
        for (let next = 0; next < LILY_PADS.length; next++) {
          if (visited.has(next)) continue;
          if (isPadReserved(next, frogId) || isPadNearCursor(next, now)) continue;
          if (Math.hypot(centers[next].x - c.x, centers[next].y - c.y) <= maxHop) {
            const nextPath = [...current.path, next];
            if (next === destPadIdx) return nextPath;
            visited.add(next);
            queue.push({ idx: next, path: nextPath });
          }
        }
      }

      return [destPadIdx];
    };

    const launchJump = (
      frog: Frog,
      destX: number,
      destY: number,
      targetPadIndex: number | null,
      targetPetalId: number | null,
      targetFoodId: number | null,
      now: number,
      remainingPads: number[] = []
    ) => {
      if (targetPadIndex !== null && isPadReserved(targetPadIndex, frog.id)) {
        return false;
      }
      const jumpingCount = frogs.filter(
        (f) => f.state === "jumping" || f.state === "startled"
      ).length;
      if (jumpingCount >= 2 && frog.state !== "startled") return false;

      addRipple(frog.x, frog.y + 4, now, 20);
      frog.padIndex = null;
      frog.state = "jumping";
      frog.stateStart = now;
      frog.fromX = frog.x;
      frog.fromY = frog.y;
      frog.toX = destX;
      frog.toY = destY;
      frog.targetPadIndex = targetPadIndex;
      frog.queuedPads = remainingPads;
      frog.targetPetalId = targetPetalId;
      frog.targetFoodId = targetFoodId;
      frog.jumpDuration = reducedMotion ? REDUCED_JUMP_MS : JUMP_DURATION_MS;
      if (Math.abs(destX - frog.x) > 2) {
        frog.facing = destX >= frog.x ? 1 : -1;
      }

      setJumpCount((c) => c + 1);
      return true;
    };

    const launchPadPath = (frog: Frog, destPadIdx: number, now: number) => {
      const path = reducedMotion
        ? [destPadIdx]
        : findSteppingPath(frog.x, frog.y, destPadIdx, now, frog.id);
      const firstPad = path[0];
      const c = padCenter(LILY_PADS[firstPad], width, height, now, reducedMotion);
      return launchJump(frog, c.x, c.y - 2, firstPad, null, null, now, path.slice(1));
    };

    const pickNearestSittingFrog = (
      targetX: number,
      targetY: number,
      now: number
    ): Frog | null => {
      const jumpingCount = frogs.filter(
        (f) => f.state === "jumping" || f.state === "startled"
      ).length;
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

    const handlePointerMove = (x: number, y: number) => {
      const now = performance.now();
      lastInteractionAt = now;
      pointerOnStage = true;
      pointerX = x;
      pointerY = y;

      // 1. Startle any sitting frog near the cursor (or sitting on the hovered leaf)
      for (const frog of frogs) {
        if (frog.state !== "sitting" || now < frog.startleCooldownUntil) continue;
        const distToFrog = Math.hypot(frog.x - x, frog.y - y);
        const onHoveredLeaf =
          frog.padIndex !== null && isPadNearCursor(frog.padIndex, now);

        if (distToFrog <= STARTLE_RADIUS || onHoveredLeaf) {
          const escapePadIdx = findEmptyPad(x, y, now, "farthest", frog.id, true);
          if (escapePadIdx !== null) {
            frog.startleCooldownUntil = now + STARTLE_COOLDOWN_MS;
            frog.state = "startled";
            frog.stateStart = now;
            frog.targetPadIndex = escapePadIdx;
            frog.targetPetalId = null;
            frog.targetFoodId = null;
            if (reducedMotion) {
              const c = padCenter(
                LILY_PADS[escapePadIdx],
                width,
                height,
                now,
                reducedMotion
              );
              launchJump(frog, c.x, c.y - 2, escapePadIdx, null, null, now);
            }
          }
          return;
        }
      }

      // 2. Otherwise if cursor hovers near floating food or petal (not on a leaf), nearest frog jumps
      const threshold = 40;

      let bestFood: FoodPellet | null = null;
      let bestFoodDist = threshold;
      for (const food of foods) {
        if (food.eatenAt !== null) continue;
        const alreadyTargeted = frogs.some(
          (f) => f.state === "jumping" && f.targetFoodId === food.id
        );
        if (alreadyTargeted) continue;
        const d = Math.hypot(food.x - x, food.y - y);
        if (d < bestFoodDist) {
          bestFoodDist = d;
          bestFood = food;
        }
      }

      if (bestFood) {
        const frog = pickNearestSittingFrog(bestFood.x, bestFood.y, now);
        if (frog) {
          launchJump(frog, bestFood.x, bestFood.y - 2, null, null, bestFood.id, now);
        }
        return;
      }

      let bestPetal: Petal | null = null;
      let bestPetalDist = threshold;
      for (const petal of petals) {
        if (petal.state !== "floating") continue;
        const alreadyTargeted = frogs.some(
          (f) => f.state === "jumping" && f.targetPetalId === petal.id
        );
        if (alreadyTargeted) continue;
        const d = Math.hypot(petal.x - x, petal.y - y);
        if (d < bestPetalDist) {
          bestPetalDist = d;
          bestPetal = petal;
        }
      }

      if (bestPetal) {
        const frog = pickNearestSittingFrog(bestPetal.x, bestPetal.y, now);
        if (frog) {
          launchJump(frog, bestPetal.x, bestPetal.y - 2, null, bestPetal.id, null, now);
        }
      }
    };

    const dropFoodAndPetal = (x: number, y: number) => {
      const now = performance.now();
      lastInteractionAt = now;
      pointerOnStage = true;
      pointerX = x;
      pointerY = y;

      const onLeaf = LILY_PADS.some((pad) => {
        const c = padCenter(pad, width, height, now, reducedMotion);
        const dx = (x - c.x) / c.rx;
        const dy = (y - c.y) / c.ry;
        return dx * dx + dy * dy <= 1;
      });
      if (onLeaf) {
        return;
      }

      const clampedX = Math.max(24, Math.min(width - 24, x));
      const clampedY = Math.max(24, Math.min(height - 20, y));

      // Drop tiny golden food pellets on click/tap (petals only fall naturally from above)
      const primaryFoodId = nextEntityId++;
      const foodOffsets = [
        { id: primaryFoodId, dx: -5, dy: -2, r: 3.1 },
        { id: nextEntityId++, dx: 6, dy: 4, r: 2.5 },
      ];

      for (const fo of foodOffsets) {
        if (foods.length >= MAX_FOOD) {
          const idx = foods.findIndex(
            (fd) =>
              !frogs.some((f) => f.state === "jumping" && f.targetFoodId === fd.id)
          );
          if (idx !== -1) foods.splice(idx, 1);
          else foods.shift();
        }
        foods.push({
          id: fo.id,
          x: Math.max(18, Math.min(width - 18, clampedX + fo.dx)),
          y: Math.max(18, Math.min(height - 16, clampedY + fo.dy)),
          radius: fo.r,
          swayPhase: Math.random() * Math.PI * 2,
          createdAt: now,
          maxAgeMs: FOOD_LIFETIME_MS,
          eatenAt: null,
        });
      }

      addRipple(clampedX, clampedY, now, 28);

      const frog = pickNearestSittingFrog(clampedX, clampedY, now);
      if (frog) {
        const targetFood = foods.find((fd) => fd.id === primaryFoodId);
        if (targetFood) {
          launchJump(
            frog,
            targetFood.x,
            targetFood.y - 2,
            null,
            null,
            targetFood.id,
            now
          );
        }
      }
      ensureLoop();
    };

    const updateSize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      width = Math.max(200, canvas.clientWidth || 640);
      height = Math.max(120, canvas.clientHeight || 200);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ensureSpriteCache();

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
        } else if (p.state === "floating") {
          p.x += Math.sin(now * 0.0011 + p.swayPhase) * 3.5 * dt;
          p.y += Math.cos(now * 0.0014 + p.swayPhase) * 1.4 * dt;
          if (now - p.landedAt > p.maxFloatMs) {
            addRipple(p.x, p.y, now, 18);
            petals.splice(i, 1);
          }
        } else if (p.state === "sinking") {
          p.y += 12 * dt;
          if (now - p.sinkStartAt > 280) {
            petals.splice(i, 1);
          }
        }
      }

      // Update floating food pellets
      for (let i = foods.length - 1; i >= 0; i--) {
        const fd = foods[i];
        if (fd.eatenAt !== null) {
          if (now - fd.eatenAt > 180) {
            foods.splice(i, 1);
          }
        } else {
          fd.x += Math.sin(now * 0.0013 + fd.swayPhase) * 2 * dt;
          fd.y += Math.cos(now * 0.0016 + fd.swayPhase) * 1 * dt;
          if (now - fd.createdAt > fd.maxAgeMs) {
            foods.splice(i, 1);
          }
        }
      }

      // Update frogs
      for (const frog of frogs) {
        if (now >= frog.nextBlinkAt) {
          frog.blinkUntil = now + 135;
          frog.nextBlinkAt = now + 2600 + Math.random() * 3400;
        }

        const targetPupilX = pointerOnStage
          ? Math.max(-1.35, Math.min(1.35, ((pointerX - frog.x) / 90) * 1.35))
          : 0;
        const targetPupilY = pointerOnStage
          ? Math.max(-1.15, Math.min(1.15, ((pointerY - frog.y) / 60) * 1.15))
          : 0;
        const pupilLerp = Math.min(1, dt * 10);
        frog.pupilX += (targetPupilX - frog.pupilX) * pupilLerp;
        frog.pupilY += (targetPupilY - frog.pupilY) * pupilLerp;

        if (frog.state === "sitting") {
          if (frog.padIndex !== null) {
            const c = padCenter(LILY_PADS[frog.padIndex], width, height, now, reducedMotion);
            frog.x = c.x;
            frog.y = c.y - 2;
          }
          // Continue stepping along multi-pad path after brief landing squash
          if (frog.queuedPads.length > 0 && now >= frog.landSquashUntil) {
            const nextPad = frog.queuedPads[0];
            const rest = frog.queuedPads.slice(1);
            if (!isPadReserved(nextPad, frog.id) && !isPadNearCursor(nextPad, now)) {
              const c = padCenter(LILY_PADS[nextPad], width, height, now, reducedMotion);
              const started = launchJump(
                frog,
                c.x,
                c.y - 2,
                nextPad,
                null,
                null,
                now,
                rest
              );
              if (!started) {
                frog.queuedPads = [];
              }
            } else {
              frog.queuedPads = [];
            }
          }
        } else if (frog.state === "startled") {
          if (frog.padIndex !== null) {
            const c = padCenter(LILY_PADS[frog.padIndex], width, height, now, reducedMotion);
            frog.x = c.x;
            frog.y = c.y - 2;
          }
          if (now - frog.stateStart >= STARTLE_MOMENT_MS) {
            const destIdx =
              frog.targetPadIndex !== null &&
              !isPadReserved(frog.targetPadIndex, frog.id) &&
              !isPadNearCursor(frog.targetPadIndex, now)
                ? frog.targetPadIndex
                : findEmptyPad(pointerX, pointerY, now, "farthest", frog.id, true);
            if (destIdx !== null) {
              launchPadPath(frog, destIdx, now);
            } else {
              frog.state = "sitting";
              frog.targetPadIndex = null;
              frog.queuedPads = [];
            }
          }
        } else if (frog.state === "jumping") {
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
          } else if (frog.targetFoodId !== null) {
            const fd = foods.find((item) => item.id === frog.targetFoodId);
            if (fd && fd.eatenAt === null) {
              frog.toX = fd.x;
              frog.toY = fd.y - 2;
            }
          } else if (frog.targetPetalId !== null) {
            const p = petals.find((pt) => pt.id === frog.targetPetalId);
            if (p && p.state === "floating") {
              frog.toX = p.x;
              frog.toY = p.y - 2;
            }
          }

          const elapsed = now - frog.stateStart;
          const progress = Math.min(1, elapsed / frog.jumpDuration);
          frog.x = frog.fromX + (frog.toX - frog.fromX) * progress;
          frog.y = frog.fromY + (frog.toY - frog.fromY) * progress;

          if (progress >= 1) {
            if (frog.targetPadIndex !== null) {
              frog.state = "sitting";
              frog.padIndex = frog.targetPadIndex;
              frog.targetPadIndex = null;
              frog.targetPetalId = null;
              frog.targetFoodId = null;
              frog.cooldownUntil = now + COOLDOWN_MS;
              frog.landSquashUntil = now + 130;
              addRipple(frog.x, frog.y + 4, now, 26);
            } else if (frog.targetFoodId !== null) {
              // Ate food pellet on the water! Quick happy splash then swim to empty leaf
              const eaten = foods.find((fd) => fd.id === frog.targetFoodId);
              if (eaten && eaten.eatenAt === null) {
                eaten.eatenAt = now;
              }
              frog.targetFoodId = null;
              frog.padIndex = null;
              frog.state = "floating";
              frog.stateStart = now;
              frog.floatUntil = now + (reducedMotion ? 350 : 650);
              addRipple(frog.x, frog.y + 2, now, 24, 800);
              addSplashBubbles(frog.x, frog.y, now);
              setSplashCount((s) => s + 1);
            } else {
              // Landed on a sakura petal -> petal dips & sinks, frog goes "plop"!
              const landedPetal = petals.find((pt) => pt.id === frog.targetPetalId);
              if (landedPetal && landedPetal.state === "floating") {
                landedPetal.state = "sinking";
                landedPetal.sinkStartAt = now;
              }
              frog.targetPetalId = null;
              frog.padIndex = null;
              frog.state = "floating";
              frog.stateStart = now;
              frog.floatUntil =
                now + (reducedMotion ? 800 : 1500 + Math.random() * 1000);
              addRipple(frog.x, frog.y + 2, now, 34, 1150);
              addRipple(frog.x, frog.y + 2, now + 90, 22, 900);
              addSplashBubbles(frog.x, frog.y, now);
              setSplashCount((s) => s + 1);
            }
          }
        } else if (frog.state === "floating") {
          frog.y += Math.sin(now * 0.005 + frog.breathPhase) * 3.2 * dt;
          if (now >= frog.floatUntil) {
            const destIdx = findEmptyPad(frog.x, frog.y, now, "nearest", frog.id, true);
            if (destIdx !== null) {
              const c = padCenter(LILY_PADS[destIdx], width, height, now, reducedMotion);
              frog.state = "swimming";
              frog.stateStart = now;
              frog.fromX = frog.x;
              frog.fromY = frog.y;
              frog.toX = c.x;
              frog.toY = c.y - 2;
              frog.targetPadIndex = destIdx;
              frog.lastSwimRippleAt = now - 200;
              if (Math.abs(c.x - frog.x) > 2) {
                frog.facing = c.x >= frog.x ? 1 : -1;
              }
            } else {
              frog.floatUntil = now + 400;
            }
          }
        } else if (frog.state === "swimming") {
          const destIdx = frog.targetPadIndex;
          if (destIdx !== null) {
            const c = padCenter(LILY_PADS[destIdx], width, height, now, reducedMotion);
            frog.toX = c.x;
            frog.toY = c.y - 2;
          }

          const duration = reducedMotion ? 250 : SWIM_DURATION_MS;
          const progress = Math.min(1, (now - frog.stateStart) / duration);
          frog.x = frog.fromX + (frog.toX - frog.fromX) * progress;
          frog.y = frog.fromY + (frog.toY - frog.fromY) * progress;

          if (!reducedMotion && now - frog.lastSwimRippleAt > 170) {
            addRipple(frog.x - frog.facing * 6, frog.y + 3, now, 15, 700);
            frog.lastSwimRippleAt = now;
          }

          if (progress >= 1) {
            frog.state = "sitting";
            frog.padIndex = destIdx;
            frog.targetPadIndex = null;
            frog.cooldownUntil = now + COOLDOWN_MS;
            frog.landSquashUntil = now + 120;
            addRipple(frog.x, frog.y + 4, now, 22);
          }
        }
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        if (now - ripples[i].startTime > ripples[i].duration) {
          ripples.splice(i, 1);
        }
      }
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        if (now >= b.startTime) {
          b.y -= b.vy * dt;
          b.x += Math.sin(now * 0.008 + b.phase) * 4 * dt;
        }
        if (now - b.startTime > b.duration) {
          bubbles.splice(i, 1);
        }
      }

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

      // Idle frog jump after ~6s (never onto the pad under cursor)
      if (!reducedMotion && now - lastInteractionAt > IDLE_JUMP_MS) {
        lastInteractionAt = now;
        const sittingFrogs = frogs.filter(
          (f) => f.state === "sitting" && now >= f.cooldownUntil
        );
        if (sittingFrogs.length > 0) {
          const chosenFrog =
            sittingFrogs[Math.floor(Math.random() * sittingFrogs.length)];
          const chosenPad = findEmptyPad(
            chosenFrog.x,
            chosenFrog.y,
            now,
            "random",
            chosenFrog.id,
            true
          );
          if (chosenPad !== null) {
            launchPadPath(chosenFrog, chosenPad, now);
          }
        }
      }
    };

    const renderFrame = (now: number) => {
      ensureSpriteCache();
      const isDark = isDarkRef.current;
      const palette = isDark ? NIGHT_PALETTE : DAY_PALETTE;

      const waterGrad = ctx.createLinearGradient(0, 0, 0, height);
      waterGrad.addColorStop(0, palette.waterTop);
      waterGrad.addColorStop(1, palette.waterBottom);
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < 3; i++) {
        const px =
          width * (0.2 + i * 0.3) +
          (reducedMotion ? 0 : Math.sin(now * 0.00035 + i * 2.1) * 26);
        const py =
          height * (0.38 + (i % 2) * 0.24) +
          (reducedMotion ? 0 : Math.cos(now * 0.0003 + i * 1.7) * 10);
        const r = 95 + i * 20;
        const patchGrad = ctx.createRadialGradient(px, py, 4, px, py, r);
        patchGrad.addColorStop(0, palette.waterLightPatch);
        patchGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = patchGrad;
        ctx.fillRect(px - r, py - r, r * 2, r * 2);
      }

      ctx.strokeStyle = palette.wave;
      ctx.lineWidth = 1.1;
      ctx.lineCap = "round";
      for (let i = 0; i < 5; i++) {
        const y = height * (0.16 + i * 0.17);
        const drift = reducedMotion ? 0 : Math.sin(now * 0.00055 + i * 1.4) * 20;
        const x0 = 20 + ((i * 97) % 110) + drift;
        ctx.beginPath();
        ctx.moveTo(x0, y);
        ctx.bezierCurveTo(x0 + 28, y - 4, x0 + 56, y + 4, x0 + 88, y - 1);
        ctx.stroke();
      }

      for (const sp of SPARKLES) {
        const alpha = reducedMotion
          ? 0.35
          : Math.max(0, Math.sin(now * 0.0018 * sp.speed + sp.phase));
        if (alpha <= 0.05) continue;
        const sx = sp.nx * width;
        const sy = sp.ny * height;
        ctx.save();
        ctx.globalAlpha = alpha * 0.75;
        ctx.fillStyle = palette.sparkle;
        ctx.beginPath();
        ctx.moveTo(sx, sy - sp.size * 1.6);
        ctx.lineTo(sx + sp.size * 0.45, sy - sp.size * 0.45);
        ctx.lineTo(sx + sp.size * 1.6, sy);
        ctx.lineTo(sx + sp.size * 0.45, sy + sp.size * 0.45);
        ctx.lineTo(sx, sy + sp.size * 1.6);
        ctx.lineTo(sx - sp.size * 0.45, sy + sp.size * 0.45);
        ctx.lineTo(sx - sp.size * 1.6, sy);
        ctx.lineTo(sx - sp.size * 0.45, sy - sp.size * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      const vig = ctx.createRadialGradient(
        width / 2,
        height / 2,
        width * 0.28,
        width / 2,
        height / 2,
        width * 0.65
      );
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, palette.vignetteEdge);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);

      for (const r of ripples) {
        if (now < r.startTime) continue;
        const t = Math.min(1, (now - r.startTime) / r.duration);
        const radius = 5 + r.maxRadius * (1 - Math.pow(1 - t, 2));
        ctx.save();
        ctx.globalAlpha = 1 - t;
        ctx.strokeStyle = palette.ripple;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, radius, radius * 0.56, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      for (let i = 0; i < LILY_PADS.length; i++) {
        const pad = LILY_PADS[i];
        const c = padCenter(pad, width, height, now, reducedMotion);
        const sprite = spriteCache.pads[i];
        if (sprite) {
          ctx.drawImage(
            sprite.canvas,
            c.x - sprite.logicalW / 2,
            c.y - sprite.logicalH / 2,
            sprite.logicalW,
            sprite.logicalH
          );
        }
      }

      // Draw floating food pellets
      for (const fd of foods) {
        if (fd.eatenAt !== null) {
          const et = Math.min(1, (now - fd.eatenAt) / 180);
          drawFoodPellet(ctx, fd, 1 - et, 1 - et * 0.6, palette);
        } else {
          const age = now - fd.createdAt;
          const fadeStart = fd.maxAgeMs - 1500;
          const alpha =
            age > fadeStart
              ? Math.max(0, 1 - (age - fadeStart) / 1500)
              : 1;
          drawFoodPellet(ctx, fd, alpha, 1, palette);
        }
      }

      for (const p of petals) {
        if (p.state === "falling") continue;
        let alpha = 0.94;
        let scale = 1;
        if (p.state === "floating") {
          const age = now - p.landedAt;
          const fadeStart = p.maxFloatMs - 1500;
          if (age > fadeStart) {
            alpha = Math.max(0, 0.94 * (1 - (age - fadeStart) / 1500));
          }
        } else if (p.state === "sinking") {
          const st = Math.min(1, (now - p.sinkStartAt) / 280);
          alpha = 0.94 * (1 - st);
          scale = 1 - 0.55 * st;
        }
        drawPetal(ctx, p, alpha, scale, palette, isDark);
      }

      const sortedFrogs = [...frogs].sort((a, b) => a.y - b.y);
      for (const frog of sortedFrogs) {
        let arcOffset = 0;
        let scaleX = 1;
        let scaleY = 1;

        if (frog.state === "jumping") {
          const t = Math.min(1, (now - frog.stateStart) / frog.jumpDuration);
          if (t < 0.14 && !reducedMotion) {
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
        } else if (frog.state === "sitting") {
          if (now < frog.landSquashUntil && !reducedMotion) {
            const lt = 1 - (frog.landSquashUntil - now) / 130;
            const s = Math.sin(lt * Math.PI);
            scaleX = 1 + 0.2 * s;
            scaleY = 1 - 0.18 * s;
          } else if (!reducedMotion) {
            const breath =
              1 + 0.015 * (1 + Math.sin(now * 0.003 + frog.breathPhase));
            scaleX = breath;
            scaleY = breath;
          }
        }

        const sprite =
          frog.state === "jumping" ? spriteCache.frogJump : spriteCache.frogSit;
        drawFrogDynamic(
          ctx,
          frog,
          sprite,
          arcOffset,
          scaleX,
          scaleY,
          now < frog.blinkUntil,
          frog.state === "startled",
          palette
        );
      }

      for (const b of bubbles) {
        if (now < b.startTime) continue;
        const bt = Math.min(1, (now - b.startTime) / b.duration);
        ctx.save();
        ctx.globalAlpha = 1 - bt;
        ctx.strokeStyle = palette.bubble;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      for (const p of petals) {
        if (p.state !== "falling") continue;
        drawPetal(ctx, p, 0.95, 1, palette, isDark);
      }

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
      frogs.some((f) => f.state !== "sitting") ||
      ripples.length > 0 ||
      bubbles.length > 0;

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
      handlePointerMove(e.clientX - rect.left, e.clientY - rect.top);
    };

    const onPointerLeave = () => {
      pointerOnStage = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      unlockAudio();
      const rect = canvas.getBoundingClientRect();
      dropFoodAndPetal(e.clientX - rect.left, e.clientY - rect.top);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        unlockAudio();
        dropFoodAndPetal(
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
      ensureSpriteCache();
      renderFrame(performance.now());
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("pointercancel", onPointerLeave);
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
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("pointercancel", onPointerLeave);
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
      <p className="font-mono text-[0.78rem] text-[var(--color-text)] tabular-nums">
        {splashCount} {splashCount === 1 ? "splash" : "splashes"}
      </p>
      <p className="mt-1">
        Hover to spook the frogs. Click the water to feed them.
      </p>
    </div>
  );

  return (
    <StageFrame caption={caption} stageClassName="h-[200px]">
      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="img"
        aria-label="Interactive pond with frogs"
        aria-describedby="frog-pond-description"
        className="block w-full h-full cursor-pointer touch-manipulation"
      />
      <p id="frog-pond-description" className="sr-only">
        An interactive pond with nine lily pads, three frogs, floating food pellets,
        and falling sakura petals. Frogs avoid whichever leaf your cursor is hovering
        over, and clicking the water drops food for the nearest frog to jump to and
        eat.
      </p>
    </StageFrame>
  );
}

export default FrogPondStage;
