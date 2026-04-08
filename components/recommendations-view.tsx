"use client";

import { RecommendationList } from "@/components/recommendation-list";
import { filterConversations } from "@/lib/analytics/dashboard";
import { getMockConversations, mockRecommendations } from "@/lib/data/mock-data";
import { useDashboardStore } from "@/lib/state/dashboard-store";

const conversations = getMockConversations();

export function RecommendationsView() {
  const { deferredFilters, recommendationStatus } = useDashboardStore();
  const current = filterConversations(conversations, deferredFilters);
  const filteredRecommendations = mockRecommendations.filter((item) => {
    if (deferredFilters.topic !== "all" && item.relatedTopic !== deferredFilters.topic) {
      return false;
    }

    return current.some((conversation) => conversation.topic === item.relatedTopic);
  });

  const acceptedCount = Object.values(recommendationStatus).filter((status) => status === "accepted").length;
  const savedCount = Object.values(recommendationStatus).filter((status) => status === "saved").length;

  return (
    <div className="content-stack">
      <section className="overview-grid">
        <div className="panel">
          <span className="section-kicker">Execution summary</span>
          <h3>What the team is doing with these insights</h3>
          <div className="summary-grid">
            <div className="summary-stat">
              <strong>{filteredRecommendations.length}</strong>
              <span className="summary-stat-label">active recommendations</span>
            </div>
            <div className="summary-stat">
              <strong>{acceptedCount}</strong>
              <span className="summary-stat-label">accepted</span>
            </div>
            <div className="summary-stat">
              <strong>{savedCount}</strong>
              <span className="summary-stat-label">saved for later</span>
            </div>
          </div>
          <p className="summary-copy">
            This page closes the loop between analytics and action. It is designed
            for a TPM or support leader who needs to leave a review session with an
            actual plan, not just a chart.
          </p>
        </div>
        <div className="panel note-panel">
          <span className="section-kicker">Suggested operating model</span>
          <h3>Run the review weekly</h3>
          <ul>
            <li>Start with the biggest drop in resolution or CSAT.</li>
            <li>Confirm whether the root cause is content, action, or policy.</li>
            <li>Accept one high-confidence change per failing topic.</li>
          </ul>
        </div>
      </section>
      <RecommendationList recommendations={filteredRecommendations} />
    </div>
  );
}
