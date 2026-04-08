"use client";

import { Recommendation } from "@/lib/data/types";
import { useDashboardStore } from "@/lib/state/dashboard-store";

const labels = {
  accepted: "Accepted",
  dismissed: "Dismissed",
  saved: "Saved",
};

export function RecommendationList({
  recommendations,
}: {
  recommendations: Recommendation[];
}) {
  const {
    recommendationStatus,
    setRecommendationStatus,
    clearRecommendationStatus,
  } = useDashboardStore();

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <span className="section-kicker">Playbook</span>
          <h3>Recommended next actions</h3>
        </div>
      </div>
      <div className="recommendation-list">
        {recommendations.map((item) => {
          const status = recommendationStatus[item.id];

          return (
            <article key={item.id} className="recommendation-card">
              <div className="recommendation-top">
                <div>
                  <div className="tag-row">
                    <span className={`priority-chip ${item.priority.toLowerCase()}`}>
                      {item.priority}
                    </span>
                    <span className="subtle-chip">{item.owner}</span>
                    {status ? <span className="subtle-chip active">{labels[status]}</span> : null}
                  </div>
                  <h3>{item.title}</h3>
                </div>
                <div className="confidence-block">
                  <span>Confidence</span>
                  <strong>{Math.round(item.confidence * 100)}%</strong>
                </div>
              </div>
              <p>{item.rationale}</p>
              <div className="recommendation-meta">
                <span>Topic: {item.relatedTopic}</span>
                <span>Impact: {item.estimatedImpact}</span>
              </div>
              <div className="recommendation-actions">
                <button type="button" onClick={() => setRecommendationStatus(item.id, "accepted")}>
                  Accept
                </button>
                <button type="button" onClick={() => setRecommendationStatus(item.id, "saved")}>
                  Save
                </button>
                <button type="button" onClick={() => setRecommendationStatus(item.id, "dismissed")}>
                  Dismiss
                </button>
                {status ? (
                  <button type="button" className="link-button" onClick={() => clearRecommendationStatus(item.id)}>
                    Clear
                  </button>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
