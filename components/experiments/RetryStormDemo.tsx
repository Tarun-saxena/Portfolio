"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export type BackoffStrategy = "fixed" | "exponential" | "exponential + jitter";

interface SimulationConfig {
  failureRate: number;
  baseDelayMs: number;
  maxRetries: number;
  backoff: BackoffStrategy;
}

interface TimelineBucket {
  timeMs: number;
  retriesPerSec: number;
  retriesCount: number;
}

interface SimulationResult {
  buckets: TimelineBucket[];
  durationMs: number;
  steadyRetriesPerSec: number;
  totalAttempts: number;
  totalRetries: number;
  failedJobs: number;
  peakRetriesPerSec: number;
  peakBucketIndex: number;
}

const JOB_COUNT = 100;
const BUCKET_COUNT = 48;
const INTAKE_BURST_MS = 180;

const DEFAULT_CONFIG: SimulationConfig = {
  failureRate: 65,
  baseDelayMs: 250,
  maxRetries: 4,
  backoff: "exponential",
};

const BACKOFF_OPTIONS: { value: BackoffStrategy; label: string }[] = [
  { value: "fixed", label: "fixed" },
  { value: "exponential", label: "exponential" },
  { value: "exponential + jitter", label: "exponential + jitter" },
];

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function computeBackoffDelay(
  retryNumber: number,
  baseDelayMs: number,
  backoff: BackoffStrategy,
  rng: () => number
): number {
  if (backoff === "fixed") {
    return baseDelayMs;
  }
  const exponentialDelay = baseDelayMs * Math.pow(2, retryNumber - 1);
  if (backoff === "exponential") {
    return exponentialDelay;
  }
  // Full jitter spreads synchronized retries across [0, exponentialDelay]
  return rng() * exponentialDelay;
}

function runSimulation(
  config: SimulationConfig,
  seed: number
): SimulationResult {
  const rng = createRng(seed * 9973 + Math.round(config.failureRate) * 31);
  const failureProbability = config.failureRate / 100;
  const retryTimestamps: number[] = [];

  let totalAttempts = 0;
  let failedJobs = 0;
  let maxRetryTimeMs = 0;

  for (let i = 0; i < JOB_COUNT; i++) {
    // Jobs arrive in a tight initial burst so unjittered retries synchronize
    let currentTimeMs = ((i + rng() * 0.5) / JOB_COUNT) * INTAKE_BURST_MS;
    let completed = false;

    for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
      totalAttempts += 1;
      if (attempt > 0) {
        retryTimestamps.push(currentTimeMs);
        if (currentTimeMs > maxRetryTimeMs) {
          maxRetryTimeMs = currentTimeMs;
        }
      }

      const failed = rng() < failureProbability;
      if (!failed) {
        completed = true;
        break;
      }

      if (attempt < config.maxRetries) {
        const delayMs = computeBackoffDelay(
          attempt + 1,
          config.baseDelayMs,
          config.backoff,
          rng
        );
        currentTimeMs += delayMs;
      }
    }

    if (!completed) {
      failedJobs += 1;
    }
  }

  const rawDuration = Math.max(2000, maxRetryTimeMs * 1.12);
  const durationMs = Math.ceil(rawDuration / 500) * 500;
  const bucketWidthMs = durationMs / BUCKET_COUNT;
  const bucketWidthSec = bucketWidthMs / 1000;

  const counts = new Array<number>(BUCKET_COUNT).fill(0);
  for (const ts of retryTimestamps) {
    const idx = Math.min(BUCKET_COUNT - 1, Math.floor(ts / bucketWidthMs));
    counts[idx] += 1;
  }

  let peakRetriesPerSec = 0;
  let peakBucketIndex = 0;
  const buckets: TimelineBucket[] = counts.map((count, index) => {
    const rate = count / bucketWidthSec;
    if (rate > peakRetriesPerSec) {
      peakRetriesPerSec = rate;
      peakBucketIndex = index;
    }
    return {
      timeMs: (index + 0.5) * bucketWidthMs,
      retriesPerSec: rate,
      retriesCount: count,
    };
  });

  const totalRetries = retryTimestamps.length;
  const steadyRetriesPerSec = totalRetries / (durationMs / 1000);

  return {
    buckets,
    durationMs,
    steadyRetriesPerSec,
    totalAttempts,
    totalRetries,
    failedJobs,
    peakRetriesPerSec,
    peakBucketIndex,
  };
}

function formatTimeAxis(ms: number): string {
  const sec = ms / 1000;
  return sec >= 10 ? `${sec.toFixed(0)}s` : `${sec.toFixed(1)}s`;
}

export function RetryStormDemo() {
  const [config, setConfig] = useState<SimulationConfig>(DEFAULT_CONFIG);
  const [seed, setSeed] = useState<number>(1);
  const [revealProgress, setRevealProgress] = useState<number>(1);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const rafRef = useRef<number | null>(null);
  const clipId = useId();

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => stopAnimation, [stopAnimation]);

  const result = useMemo(() => runSimulation(config, seed), [config, seed]);

  const startSweepAnimation = useCallback(() => {
    stopAnimation();
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setRevealProgress(1);
      return;
    }

    setRevealProgress(0);
    const start = performance.now();
    const duration = 650;

    const step = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Ease-out cubic for crisp left-to-right trace
      const eased = 1 - Math.pow(1 - t, 3);
      setRevealProgress(eased);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [stopAnimation]);

  const handleRun = () => {
    setSeed((prev) => prev + 1);
    startSweepAnimation();
  };

  const handleReset = () => {
    stopAnimation();
    setConfig(DEFAULT_CONFIG);
    setSeed(1);
    setRevealProgress(1);
    setHoverIndex(null);
  };

  // SVG chart geometry
  const chartWidth = 580;
  const chartHeight = 176;
  const padLeft = 36;
  const padRight = 10;
  const padTop = 12;
  const padBottom = 24;
  const plotWidth = chartWidth - padLeft - padRight;
  const plotHeight = chartHeight - padTop - padBottom;

  const yMax = Math.max(
    20,
    Math.ceil(
      Math.max(result.peakRetriesPerSec, result.steadyRetriesPerSec * 1.2) / 10
    ) * 10
  );

  const toX = (index: number) =>
    padLeft + (index / (result.buckets.length - 1)) * plotWidth;
  const toY = (value: number) =>
    padTop + plotHeight - (Math.min(yMax, value) / yMax) * plotHeight;

  const linePath = result.buckets
    .map((bucket, idx) => {
      const x = toX(idx).toFixed(1);
      const y = toY(bucket.retriesPerSec).toFixed(1);
      return `${idx === 0 ? "M" : "L"}${x},${y}`;
    })
    .join(" ");

  const areaPath = `${linePath} L${toX(result.buckets.length - 1).toFixed(
    1
  )},${(padTop + plotHeight).toFixed(1)} L${padLeft.toFixed(1)},${(
    padTop + plotHeight
  ).toFixed(1)} Z`;

  const steadyY = toY(result.steadyRetriesPerSec);
  const isSpiky =
    result.peakRetriesPerSec > 0 &&
    result.peakRetriesPerSec > result.steadyRetriesPerSec * 1.8;

  const activeBucket =
    hoverIndex !== null ? result.buckets[hoverIndex] ?? null : null;

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * chartWidth;
    const clamped = Math.max(padLeft, Math.min(padLeft + plotWidth, relX));
    const ratio = (clamped - padLeft) / plotWidth;
    const idx = Math.round(ratio * (result.buckets.length - 1));
    setHoverIndex(idx);
  };

  return (
    <section
      aria-labelledby="retry-storm-heading"
      className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card-soft)] p-5 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="retry-storm-heading"
            className="text-[1.05rem] font-medium tracking-[-0.01em] text-[var(--color-text)]"
          >
            BullMQ Retry-Storm Simulator
          </h2>
          <p className="text-[0.85rem] text-[var(--color-text-muted)] mt-0.5">
            {JOB_COUNT} jobs hit a degraded dependency in{" "}
            <span className="font-mono tabular-nums">{INTAKE_BURST_MS}ms</span>.
            Compare bursty retry waves against a steady baseline.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRun}
            className="px-3 py-1.5 rounded-lg text-[0.82rem] font-medium bg-[var(--color-text)] text-[var(--color-bg)] hover:opacity-85 transition-opacity cursor-pointer"
          >
            Run
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-lg text-[0.82rem] font-medium border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
        <label className="block space-y-1.5">
          <div className="flex items-center justify-between text-[0.8rem]">
            <span className="text-[var(--color-text-muted)]">Failure rate</span>
            <span className="font-mono tabular-nums text-[var(--color-text)]">
              {config.failureRate}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={95}
            step={1}
            value={config.failureRate}
            onChange={(e) =>
              setConfig((prev) => ({
                ...prev,
                failureRate: Number(e.target.value),
              }))
            }
            className="w-full accent-[var(--color-text)] cursor-pointer"
          />
        </label>

        <label className="block space-y-1.5">
          <div className="flex items-center justify-between text-[0.8rem]">
            <span className="text-[var(--color-text-muted)]">
              Base retry delay
            </span>
            <span className="font-mono tabular-nums text-[var(--color-text)]">
              {config.baseDelayMs}ms
            </span>
          </div>
          <input
            type="range"
            min={50}
            max={1000}
            step={25}
            value={config.baseDelayMs}
            onChange={(e) =>
              setConfig((prev) => ({
                ...prev,
                baseDelayMs: Number(e.target.value),
              }))
            }
            className="w-full accent-[var(--color-text)] cursor-pointer"
          />
        </label>

        <label className="block space-y-1.5">
          <div className="flex items-center justify-between text-[0.8rem]">
            <span className="text-[var(--color-text-muted)]">Max retries</span>
            <span className="font-mono tabular-nums text-[var(--color-text)]">
              {config.maxRetries}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={6}
            step={1}
            value={config.maxRetries}
            onChange={(e) =>
              setConfig((prev) => ({
                ...prev,
                maxRetries: Number(e.target.value),
              }))
            }
            className="w-full accent-[var(--color-text)] cursor-pointer"
          />
        </label>
      </div>

      {/* Backoff selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-[0.8rem] text-[var(--color-text-muted)]">
          Backoff type
        </span>
        <div
          role="group"
          aria-label="Backoff type"
          className="inline-flex flex-wrap rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-0.5 gap-0.5"
        >
          {BACKOFF_OPTIONS.map((option) => {
            const active = config.backoff === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  setConfig((prev) => ({ ...prev, backoff: option.value }))
                }
                className={
                  active
                    ? "px-2.5 py-1 rounded-md text-[0.78rem] font-mono bg-[var(--color-card-soft)] text-[var(--color-text)] font-medium transition-colors cursor-pointer"
                    : "px-2.5 py-1 rounded-md text-[0.78rem] font-mono text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors cursor-pointer"
                }
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live SVG chart */}
      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[0.75rem] text-[var(--color-text-muted)]">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block w-3 h-[2px] bg-[var(--color-text)]"
                aria-hidden="true"
              />
              Retries / sec
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block w-3 border-t border-dashed border-[var(--color-text-subtle)]"
                aria-hidden="true"
              />
              Steady baseline (
              <span className="font-mono tabular-nums">
                {result.steadyRetriesPerSec.toFixed(0)}/s
              </span>
              )
            </span>
          </div>

          <div className="font-mono tabular-nums text-[0.75rem] min-h-[1.1em]">
            {activeBucket ? (
              <span>
                t={(activeBucket.timeMs / 1000).toFixed(2)}s ·{" "}
                {Math.round(activeBucket.retriesPerSec)}/s
              </span>
            ) : (
              <span>
                {isSpiky ? "bursty retry waves" : "smoothed retry load"}
              </span>
            )}
          </div>
        </div>

        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`Line chart of retry attempts per second over ${(
            result.durationMs / 1000
          ).toFixed(1)} seconds using ${config.backoff} backoff`}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHoverIndex(null)}
        >
          <defs>
            <clipPath id={clipId}>
              <rect
                x={padLeft}
                y={0}
                width={plotWidth * revealProgress + 4}
                height={chartHeight}
              />
            </clipPath>
          </defs>

          {/* Horizontal gridlines + Y labels */}
          {[0, 0.5, 1].map((fraction) => {
            const val = yMax * fraction;
            const y = toY(val);
            return (
              <g key={fraction}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={padLeft + plotWidth}
                  y2={y}
                  stroke="var(--color-border)"
                  strokeWidth={1}
                />
                <text
                  x={padLeft - 6}
                  y={y + 3}
                  textAnchor="end"
                  fill="var(--color-text-subtle)"
                  fontSize="10"
                  fontFamily="var(--font-mono)"
                >
                  {Math.round(val)}
                </text>
              </g>
            );
          })}

          {/* Steady baseline reference */}
          {result.totalRetries > 0 && (
            <line
              x1={padLeft}
              y1={steadyY}
              x2={padLeft + plotWidth}
              y2={steadyY}
              stroke="var(--color-text-subtle)"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
          )}

          {/* Animated area + line */}
          <g clipPath={`url(#${clipId})`}>
            <path
              d={areaPath}
              fill="rgba(var(--ink-rgb), 0.06)"
            />
            <path
              d={linePath}
              fill="none"
              stroke="var(--color-text)"
              strokeWidth={1.6}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {result.peakRetriesPerSec > 0 && (
              <circle
                cx={toX(result.peakBucketIndex)}
                cy={toY(result.peakRetriesPerSec)}
                r={3}
                fill={isSpiky ? "#d97706" : "var(--color-text)"}
              />
            )}
          </g>

          {/* Hover guide */}
          {hoverIndex !== null && result.buckets[hoverIndex] && (
            <g>
              <line
                x1={toX(hoverIndex)}
                y1={padTop}
                x2={toX(hoverIndex)}
                y2={padTop + plotHeight}
                stroke="var(--color-border)"
                strokeWidth={1}
              />
              <circle
                cx={toX(hoverIndex)}
                cy={toY(result.buckets[hoverIndex].retriesPerSec)}
                r={3.5}
                fill="var(--color-bg)"
                stroke="var(--color-text)"
                strokeWidth={1.5}
              />
            </g>
          )}

          {/* X-axis labels */}
          <text
            x={padLeft}
            y={chartHeight - 5}
            textAnchor="start"
            fill="var(--color-text-subtle)"
            fontSize="10"
            fontFamily="var(--font-mono)"
          >
            0s
          </text>
          <text
            x={padLeft + plotWidth / 2}
            y={chartHeight - 5}
            textAnchor="middle"
            fill="var(--color-text-subtle)"
            fontSize="10"
            fontFamily="var(--font-mono)"
          >
            {formatTimeAxis(result.durationMs / 2)}
          </text>
          <text
            x={padLeft + plotWidth}
            y={chartHeight - 5}
            textAnchor="end"
            fill="var(--color-text-subtle)"
            fontSize="10"
            fontFamily="var(--font-mono)"
          >
            {formatTimeAxis(result.durationMs)}
          </text>
        </svg>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2.5">
          <div className="text-[0.75rem] text-[var(--color-text-muted)]">
            Total attempts
          </div>
          <div className="mt-0.5 text-[1rem] font-medium font-mono tabular-nums text-[var(--color-text)]">
            {result.totalAttempts}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2.5">
          <div className="text-[0.75rem] text-[var(--color-text-muted)]">
            Failed jobs
          </div>
          <div className="mt-0.5 text-[1rem] font-medium font-mono tabular-nums text-[var(--color-text)]">
            {result.failedJobs}
            <span className="text-[0.78rem] text-[var(--color-text-subtle)]">
              /{JOB_COUNT}
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2.5">
          <div className="text-[0.75rem] text-[var(--color-text-muted)]">
            Peak retries/sec
          </div>
          <div className="mt-0.5 text-[1rem] font-medium font-mono tabular-nums text-[var(--color-text)]">
            {Math.round(result.peakRetriesPerSec)}/s
          </div>
        </div>
      </div>
    </section>
  );
}

export default RetryStormDemo;
