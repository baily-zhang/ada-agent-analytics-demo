"use client";

import { FailureCluster } from "@/lib/data/types";

export function FailureClusters({ clusters }: { clusters: FailureCluster[] }) {
  if (!clusters.length) {
    return (
      <div className="panel empty-state">
        <h3>No active failure clusters</h3>
        <p>This slice is mostly healthy. Try a different topic or a wider date range.</p>
      </div>
    );
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <span className="section-kicker">Failure clusters</span>
          <h3>Dominant root causes</h3>
        </div>
      </div>
      <div className="cluster-list">
        {clusters.map((cluster) => (
          <article key={cluster.reason} className="cluster-card">
            <div className="cluster-top">
              <div>
                <h4>{cluster.label}</h4>
                <p>{cluster.description}</p>
              </div>
              <span className="cluster-share">{(cluster.share * 100).toFixed(0)}%</span>
            </div>
            <div className="cluster-meta">
              <span>{cluster.count} conversations</span>
              <span>Example: {cluster.exampleConversationId}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
