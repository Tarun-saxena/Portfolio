"use client";

import { useEffect, useState } from "react";
import { SectionHeader } from "@/components/SectionHeader";

interface ContributionDay {
    color: string;
    contributionCount: number;
    date: string;
    weekday: number;
}
interface ContributionWeek {
    contributionDays: ContributionDay[];
}
interface ContributionCalendar {
    totalContributions: number;
    weeks: ContributionWeek[];
}
interface ApiResponse {
    provider: string;
    contributions: ContributionCalendar;
}

export default function GithubHeatmap({
    heading = "Contribution",
}: {
    heading?: string;
}) {
    const [data, setData] = useState<ApiResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);

    useEffect(() => {
        async function fetchContributions() {
            try {
                const res = await fetch("/api/github-contributions");
                if (!res.ok) throw new Error("Failed to fetch contribution data");
                const result = await res.json();
                setData(result);
            } catch (err: unknown) {
                setError(err instanceof Error ? err.message : "An error occurred");
            } finally {
                setIsLoading(false);
            }
        }
        fetchContributions();
    }, []);

    if (isLoading) {
        return (
            <section className="w-full min-w-0 overflow-hidden" aria-busy="true">
                <SectionHeader
                    id="github-activity-heading"
                    title={heading}
                    description="Loading contributions..."
                />
                <div className="w-full overflow-x-auto pb-1 scrollbar-none">
                    <div className="w-full min-w-[460px] sm:min-w-0 flex flex-col">
                        <div className="h-[16px] mb-2" />
                        <div
                            className="grid w-full gap-[2px]"
                            style={{ gridTemplateColumns: "repeat(53, minmax(0, 1fr))" }}
                        >
                            {Array.from({ length: 53 }).map((_, wIdx) => (
                                <div key={wIdx} className="flex flex-col gap-[2px]">
                                    {Array.from({ length: 7 }).map((__, dIdx) => (
                                        <div
                                            key={dIdx}
                                            className="w-full aspect-square rounded-[2px] bg-[#f0f0f2] dark:bg-[#1b1b1d] animate-pulse"
                                        />
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-6 pb-2">
                    <div className="h-5" />
                    <div className="h-4 w-32 rounded bg-[#f0f0f2] dark:bg-[#1b1b1d] animate-pulse self-end sm:self-auto" />
                </div>
            </section>
        );
    }

    if (error || !data) {
        return (
            <section className="w-full min-w-0">
                <SectionHeader title={heading} />
                <div className="w-full py-6 text-center text-xs font-mono text-rose-500 dark:text-rose-400">
                    Failed to load GitHub activity data.
                </div>
            </section>
        );
    }

    const { weeks, totalContributions } = data.contributions;
    const totalDescription =
        typeof totalContributions === "number"
            ? `${totalContributions.toLocaleString()} contributions in the last year`
            : undefined;

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthLabels: { text: string; colIndex: number }[] = [];
    let lastMonth = -1;
    weeks.forEach((week, colIdx) => {
        const firstDayDateStr = week.contributionDays[0]?.date;
        if (firstDayDateStr) {
            const date = new Date(firstDayDateStr);
            const month = date.getMonth();
            if (month !== lastMonth) {
                const lastAddedLabel = monthLabels[monthLabels.length - 1];
                if (!lastAddedLabel || colIdx - lastAddedLabel.colIndex >= 3) {
                    monthLabels.push({ text: months[month], colIndex: colIdx });
                    lastMonth = month;
                }
            }
        }
    });

    // Grayscale contribution scale
    function cellClass(count: number) {
        if (count <= 0) return "bg-[#f0f0f2] dark:bg-[#1b1b1d]";
        if (count <= 2) return "bg-[#d1d1d6] dark:bg-[#3a3a3e]";
        if (count <= 5) return "bg-[#9999a0] dark:bg-[#66666b]";
        if (count <= 9) return "bg-[#55555c] dark:bg-[#9a9a9f]";
        return "bg-[#18181b] dark:bg-[#f0f0f0]";
    }

    return (
        <section className="w-full min-w-0 overflow-hidden">
            <SectionHeader
                id="github-activity-heading"
                title={heading}
                description={totalDescription}
            />

            {/* Full-Width Scrollable Heatmap Container */}
            <div className="w-full overflow-x-auto pb-1 scrollbar-none">
                <div className="w-full min-w-[460px] sm:min-w-0 flex flex-col">
                    {/* Month Labels CSS Grid */}
                    <div
                        className="grid w-full gap-[2px] mb-2 select-none"
                        style={{
                            gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))`,
                        }}
                    >
                        {monthLabels.map((m, idx) => (
                            <div
                                key={`${m.text}-${m.colIndex}-${idx}`}
                                className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500 whitespace-nowrap"
                                style={{ gridColumnStart: m.colIndex + 1 }}
                            >
                                {m.text}
                            </div>
                        ))}
                    </div>

                    {/* Contribution Heatmap CSS Grid */}
                    <div
                        className="grid w-full gap-[2px]"
                        style={{
                            gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))`,
                        }}
                    >
                        {weeks.map((week, wIdx) => (
                            <div key={wIdx} className="flex flex-col gap-[2px]">
                                {week.contributionDays.map((day, dIdx) => (
                                    <div
                                        key={dIdx}
                                        className={`w-full aspect-square rounded-[2px] transition-colors cursor-pointer ${cellClass(
                                            day.contributionCount
                                        )}`}
                                        onMouseEnter={() => setHoveredDay(day)}
                                        onMouseLeave={() => setHoveredDay(null)}
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Tooltip & Legend Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-6 pb-2">
                <div className="h-5 flex items-center font-mono text-xs text-zinc-600 dark:text-zinc-400">
                    {hoveredDay ? (
                        <span>
                            <strong className="font-semibold text-zinc-900 dark:text-white">
                                {hoveredDay.contributionCount} activities
                            </strong>{" "}
                            on{" "}
                            {new Date(hoveredDay.date).toLocaleDateString(undefined, {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                            })}
                        </span>
                    ) : null}
                </div>

                <div className="flex items-center gap-1.5 self-end sm:self-auto select-none">
                    <span className="font-sans text-[12px] text-[var(--color-text-muted)] mr-1">Less</span>
                    <div className="w-[10px] h-[10px] rounded-[2px] bg-[#f0f0f2] dark:bg-[#1b1b1d]" />
                    <div className="w-[10px] h-[10px] rounded-[2px] bg-[#d1d1d6] dark:bg-[#3a3a3e]" />
                    <div className="w-[10px] h-[10px] rounded-[2px] bg-[#9999a0] dark:bg-[#66666b]" />
                    <div className="w-[10px] h-[10px] rounded-[2px] bg-[#55555c] dark:bg-[#9a9a9f]" />
                    <div className="w-[10px] h-[10px] rounded-[2px] bg-[#18181b] dark:bg-[#f0f0f0]" />
                    <span className="font-sans text-[12px] text-[var(--color-text-muted)] ml-1">More</span>
                </div>
            </div>
        </section>
    );
}