"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";

import { FilterBar } from "@/components/filter-bar";
import { Sidebar } from "@/components/sidebar";
import { buildMetricSummaries, buildNarrativeSummary, buildTopicRows, splitComparisonWindow } from "@/lib/analytics/dashboard";
import { getMockConversations } from "@/lib/data/mock-data";
import { useDashboardStore } from "@/lib/state/dashboard-store";

const conversations = getMockConversations();

const titles: Record<string, { eyebrow: string; title: string; description: string }> = {
  "/": {
    eyebrow: "Performance Center",
    title: "AI agent performance",
    description: "Track what changed, which topics are failing, and where the next fix will move the needle.",
  },
  "/diagnostics": {
    eyebrow: "Diagnostics",
    title: "Root-cause diagnostics",
    description: "Drill into real conversations, dominant failure clusters, and the systems driving handoffs.",
  },
  "/recommendations": {
    eyebrow: "Recommendations",
    title: "Recommended actions",
    description: "Prioritize what to fix now and keep the team aligned on expected impact.",
  },
};

export function AppFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { deferredFilters } = useDashboardStore();
  const { current, previous } = splitComparisonWindow(conversations, deferredFilters);
  const summaries = buildMetricSummaries(current, previous);
  const topicRows = buildTopicRows(current);
  const summary = buildNarrativeSummary(summaries, topicRows);
  const weakestTopic = [...topicRows].sort((left, right) => left.resolutionRate - right.resolutionRate)[0];
  const priorityTone = summaries.some((item) => item.severity === "critical")
    ? "critical"
    : summaries.some((item) => item.severity === "warning")
      ? "warning"
      : "healthy";
  const activeScope = [
    deferredFilters.channel !== "all" ? deferredFilters.channel : null,
    deferredFilters.topic !== "all" ? deferredFilters.topic : null,
    deferredFilters.modelVersion !== "all" ? deferredFilters.modelVersion : null,
    `${deferredFilters.dateRangeDays}d window`,
  ].filter(Boolean);
  const copy = titles[pathname] ?? titles["/"];

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-panel">
        <section className="hero-panel">
          <div className="console-intro">
            <p className="eyebrow">{copy.eyebrow}</p>
            <h1>{copy.title}</h1>
            <p className="hero-copy">{copy.description}</p>
            <div className="scope-row">
              {activeScope.map((item) => (
                <span key={item} className="scope-pill">
                  {item}
                </span>
              ))}
            </div>
          </div>
          <div className={`hero-summary ${priorityTone}`}>
            <span className="hero-summary-label">Priority issue</span>
            <h2>{weakestTopic?.topic ?? "No active issue"}</h2>
            <p>{summary}</p>
            <div className="hero-stat-row">
              <div className="hero-stat">
                <span>Conversations</span>
                <strong>{current.length}</strong>
              </div>
              <div className="hero-stat">
                <span>Topics below 70%</span>
                <strong>
                  {topicRows.filter((item) => item.resolutionRate < 0.7).length}
                </strong>
              </div>
              <div className="hero-stat">
                <span>Compared to</span>
                <strong>{previous.length} prior</strong>
              </div>
            </div>
          </div>
        </section>
        <FilterBar />
        {children}
      </main>
    </div>
  );
}
