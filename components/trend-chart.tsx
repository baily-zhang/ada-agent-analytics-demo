"use client";

export function TrendChart({
  data,
}: {
  data: Array<{ label: string; resolutionRate: number; handoffRate: number }>;
}) {
  if (!data.length) {
    return (
      <div className="panel empty-state">
        <h3>No trend data</h3>
        <p>Try widening the time range or clearing one of the active filters.</p>
      </div>
    );
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <span className="section-kicker">Trend</span>
          <h3>Resolution vs. handoff over time</h3>
        </div>
      </div>
      <div className="trend-chart">
        {data.map((point) => (
          <button
            key={point.label}
            type="button"
            className="trend-column"
            aria-label={`${point.label}: resolution ${(point.resolutionRate * 100).toFixed(1)}%, handoff ${(point.handoffRate * 100).toFixed(1)}%`}
          >
            <div className="trend-tooltip" role="presentation">
              <strong>{point.label}</strong>
              <span>Resolution {(point.resolutionRate * 100).toFixed(1)}%</span>
              <span>Handoff {(point.handoffRate * 100).toFixed(1)}%</span>
            </div>
            <div className="trend-bars">
              <div
                className="trend-bar resolution"
                style={{ height: `${Math.max(point.resolutionRate * 100, 4)}%` }}
              />
              <div
                className="trend-bar handoff"
                style={{ height: `${Math.max(point.handoffRate * 100, 4)}%` }}
              />
            </div>
            <span>{point.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
