"use client";

import { useRouter } from "next/navigation";

import { formatFailureLabel } from "@/lib/analytics/dashboard";
import { Topic } from "@/lib/data/types";
import { useDashboardStore } from "@/lib/state/dashboard-store";

export function TopicTable({
  rows,
}: {
  rows: Array<{
    topic: Topic;
    volume: number;
    resolutionRate: number;
    handoffRate: number;
    topFailure: string;
  }>;
}) {
  const router = useRouter();
  const { updateFilters } = useDashboardStore();

  if (!rows.length) {
    return (
      <div className="panel empty-state">
        <h3>No matching topics</h3>
        <p>The current filter slice is empty. Reset filters to bring the queue back.</p>
      </div>
    );
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <span className="section-kicker">Topics</span>
          <h3>Where the agent is struggling</h3>
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Topic</th>
              <th>Volume</th>
              <th>Resolution</th>
              <th>Handoff</th>
              <th>Top failure</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.topic}
                onClick={() => {
                  updateFilters({ topic: row.topic });
                  router.push("/diagnostics");
                }}
              >
                <td>{row.topic}</td>
                <td>{row.volume}</td>
                <td>{(row.resolutionRate * 100).toFixed(1)}%</td>
                <td>{(row.handoffRate * 100).toFixed(1)}%</td>
                <td>{formatFailureLabel(row.topFailure)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
