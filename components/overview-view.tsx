"use client";

import { MetricCard } from "@/components/metric-card";
import { TopicTable } from "@/components/topic-table";
import { TrendChart } from "@/components/trend-chart";
import {
  buildMetricSummaries,
  buildTopicRows,
  buildTrendSeries,
  splitComparisonWindow,
} from "@/lib/analytics/dashboard";
import { getMockConversations } from "@/lib/data/mock-data";
import { useDashboardStore } from "@/lib/state/dashboard-store";

const conversations = getMockConversations();

const cardDetails: Record<string, string> = {
  "Resolution rate": "Click to focus on the weak shipping-delay flow that is pulling this metric down.",
  "Handoff rate": "Click to isolate voice traffic, where escalations are arriving earliest.",
  "Action failure rate": "Click to focus on refund status, where action reliability is the clearest issue.",
  "Knowledge gap rate": "Click to isolate the shipping-delay knowledge problem.",
  CSAT: "Click to inspect web chat quality, where low-satisfaction sessions cluster fastest.",
  "Average latency": "Click to isolate Atlas v4.2, the model slice with the slowest action path.",
};

export function OverviewView() {
  const { deferredFilters, filters, updateFilters } = useDashboardStore();
  const { current, previous } = splitComparisonWindow(conversations, deferredFilters);
  const summaries = buildMetricSummaries(current, previous);
  const trend = buildTrendSeries(conversations, deferredFilters);
  const topicRows = buildTopicRows(current);

  function isMetricActive(label: string) {
    if (label === "Resolution rate" || label === "Knowledge gap rate") {
      return filters.topic === "Shipping delay";
    }

    if (label === "Action failure rate") {
      return filters.topic === "Refund status";
    }

    if (label === "Handoff rate") {
      return filters.channel === "voice";
    }

    if (label === "CSAT") {
      return filters.channel === "web";
    }

    if (label === "Average latency") {
      return filters.modelVersion === "Atlas v4.2";
    }

    return false;
  }

  function handleMetricClick(label: string) {
    if (label === "Resolution rate" || label === "Knowledge gap rate") {
      updateFilters({ topic: filters.topic === "Shipping delay" ? "all" : "Shipping delay" });
      return;
    }

    if (label === "Action failure rate") {
      updateFilters({ topic: filters.topic === "Refund status" ? "all" : "Refund status" });
      return;
    }

    if (label === "Handoff rate") {
      updateFilters({ channel: filters.channel === "voice" ? "all" : "voice" });
      return;
    }

    if (label === "CSAT") {
      updateFilters({ channel: filters.channel === "web" ? "all" : "web" });
      return;
    }

    if (label === "Average latency") {
      updateFilters({
        modelVersion: filters.modelVersion === "Atlas v4.2" ? "all" : "Atlas v4.2",
      });
      return;
    }
  }

  return (
    <div className="content-stack">
      <section className="metrics-grid">
        {summaries.map((summary) => (
          <MetricCard
            key={summary.label}
            summary={summary}
            detail={cardDetails[summary.label]}
            active={isMetricActive(summary.label)}
            onClick={() => handleMetricClick(summary.label)}
          />
        ))}
      </section>
      <section className="overview-grid">
        <TrendChart data={trend} />
        <div className="panel note-panel">
          <span className="section-kicker">What changed</span>
          <h3>Two issues are driving this week&apos;s drop</h3>
          <p>
            Refund status degraded after action latency spiked for Atlas v4.2, and
            shipping-delay answers now cite the right article without handling
            carrier-specific exceptions.
          </p>
          <ul>
            <li>Refund lookup is the top reliability gap.</li>
            <li>Shipping delay is the largest knowledge gap.</li>
            <li>Voice sees the earliest escalation signal.</li>
          </ul>
        </div>
      </section>
      <TopicTable rows={topicRows} />
    </div>
  );
}
