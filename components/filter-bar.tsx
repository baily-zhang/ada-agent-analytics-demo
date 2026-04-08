"use client";

import { getFilterOptions } from "@/lib/analytics/dashboard";
import { getMockConversations } from "@/lib/data/mock-data";
import { DashboardFilters } from "@/lib/data/types";
import { useDashboardStore } from "@/lib/state/dashboard-store";

const conversations = getMockConversations();
const options = getFilterOptions(conversations);

function updateNumericFilter(
  value: string,
  onChange: (nextValue: DashboardFilters["dateRangeDays"]) => void,
) {
  onChange(Number(value) as DashboardFilters["dateRangeDays"]);
}

export function FilterBar() {
  const { filters, updateFilters } = useDashboardStore();

  return (
    <section className="filter-panel">
      <div className="filter-header">
        <div>
          <span className="section-kicker">Explore the data</span>
          <h2>Filters</h2>
        </div>
        <button
          className="ghost-button"
          type="button"
          onClick={() =>
            updateFilters({
              dateRangeDays: 7,
              channel: "all",
              topic: "all",
              modelVersion: "all",
            })
          }
        >
          Reset
        </button>
      </div>
      <div className="filter-grid">
        <label className="filter-field">
          <span>Date range</span>
          <select
            value={filters.dateRangeDays}
            onChange={(event) =>
              updateNumericFilter(event.target.value, (dateRangeDays) =>
                updateFilters({ dateRangeDays }),
              )
            }
          >
            <option value={7}>Last 7 days</option>
            <option value={14}>Last 14 days</option>
            <option value={30}>Last 30 days</option>
          </select>
        </label>
        <label className="filter-field">
          <span>Channel</span>
          <select
            value={filters.channel}
            onChange={(event) =>
              updateFilters({
                channel: event.target.value as DashboardFilters["channel"],
              })
            }
          >
            <option value="all">All channels</option>
            {options.channels.map((channel) => (
              <option key={channel} value={channel}>
                {channel}
              </option>
            ))}
          </select>
        </label>
        <label className="filter-field">
          <span>Topic</span>
          <select
            value={filters.topic}
            onChange={(event) =>
              updateFilters({ topic: event.target.value as DashboardFilters["topic"] })
            }
          >
            <option value="all">All topics</option>
            {options.topics.map((topic) => (
              <option key={topic} value={topic}>
                {topic}
              </option>
            ))}
          </select>
        </label>
        <label className="filter-field">
          <span>Model version</span>
          <select
            value={filters.modelVersion}
            onChange={(event) =>
              updateFilters({
                modelVersion: event.target.value as DashboardFilters["modelVersion"],
              })
            }
          >
            <option value="all">All models</option>
            {options.modelVersions.map((version) => (
              <option key={version} value={version}>
                {version}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
}
