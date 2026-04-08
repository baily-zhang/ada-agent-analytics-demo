"use client";

import { ConversationList } from "@/components/conversation-list";
import { FailureClusters } from "@/components/failure-clusters";
import {
  buildFailureClusters,
  buildTopicRows,
  filterConversations,
  getSampleConversations,
} from "@/lib/analytics/dashboard";
import { getMockConversations } from "@/lib/data/mock-data";
import { useDashboardStore } from "@/lib/state/dashboard-store";

const conversations = getMockConversations();

export function DiagnosticsView() {
  const { deferredFilters, filters } = useDashboardStore();
  const current = filterConversations(conversations, deferredFilters);
  const clusters = buildFailureClusters(current);
  const topicRows = buildTopicRows(current).slice(0, 4);
  const sampleConversations = getSampleConversations(current, filters.topic);

  return (
    <div className="content-stack">
      <section className="overview-grid">
        <FailureClusters clusters={clusters} />
        <div className="panel diagnostic-summary">
          <span className="section-kicker">Current slice</span>
          <h3>{filters.topic === "all" ? "All active topics" : filters.topic}</h3>
          <p>
            Use the topic table on Overview or the global filters to narrow in on a
            specific failure pattern. This panel keeps the current narrative brief
            so a manager can decide quickly whether the issue is content, action,
            model behavior, or routing.
          </p>
          <div className="diagnostic-list">
            {topicRows.map((row) => (
              <div key={row.topic} className="diagnostic-row">
                <strong>{row.topic}</strong>
                <span>{(row.resolutionRate * 100).toFixed(1)}% resolution</span>
                <span>{(row.handoffRate * 100).toFixed(1)}% handoff</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <ConversationList conversations={sampleConversations} />
    </div>
  );
}
