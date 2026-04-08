"use client";

import { MetricSummary } from "@/lib/data/types";

function formatDelta(delta: number, tone: MetricSummary["tone"]) {
  const prefix = delta > 0 ? "+" : "";
  const toneLabel =
    tone === "positive" ? "Improved" : tone === "negative" ? "Needs attention" : "Stable";
  return `${toneLabel} ${prefix}${delta.toFixed(1)}`;
}

export function MetricCard({
  summary,
  detail,
  active = false,
  onClick,
}: {
  summary: MetricSummary;
  detail: string;
  active?: boolean;
  onClick?: () => void;
}) {
  const className = ["metric-card", summary.severity, active ? "active" : ""].join(" ").trim();

  return (
    <button type="button" className={className} onClick={onClick}>
      <div className="metric-label-row">
        <span className="metric-title">{summary.label}</span>
        <span className={`metric-delta ${summary.severity}`}>
          {formatDelta(summary.delta, summary.tone)}
        </span>
      </div>
      <strong>{summary.value}</strong>
      <p>{detail}</p>
    </button>
  );
}
