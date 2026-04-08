import {
  Channel,
  Conversation,
  DashboardFilters,
  FailureCluster,
  FailureReason,
  MetricSummary,
  ModelVersion,
  Topic,
} from "@/lib/data/types";

const failureLabels: Record<FailureReason, string> = {
  knowledge_gap: "Knowledge gap",
  action_timeout: "Action timeout",
  policy_block: "Policy block",
  low_confidence: "Low confidence",
  workflow_dead_end: "Workflow dead end",
};

const failureDescriptions: Record<FailureReason, string> = {
  knowledge_gap: "Answer quality drops when the article is relevant but too generic for the exact scenario.",
  action_timeout: "Action latency pushes the assistant into generic recovery copy and escalations.",
  policy_block: "The agent reaches a constrained policy branch with no compliant resolution path.",
  low_confidence: "The assistant hesitates on ambiguous requests and fails to converge quickly.",
  workflow_dead_end: "The current playbook covers the happy path but misses a valid next step.",
};

function formatPercent(value: number) {
  return `${(value * 100).toFixed(1)}%`;
}

function formatSignedPercent(delta: number) {
  const prefix = delta > 0 ? "+" : "";
  return `${prefix}${delta.toFixed(1)} pts`;
}

function formatMs(ms: number) {
  return `${(ms / 1000).toFixed(1)}s`;
}

function getMetricSeverity(
  label: MetricSummary["label"],
  tone: MetricSummary["tone"],
  deltaValue: number,
): MetricSummary["severity"] {
  if (tone !== "negative") {
    return "healthy";
  }

  if (label === "Average latency") {
    return deltaValue >= 0.8 ? "critical" : "warning";
  }

  return deltaValue >= 8 ? "critical" : "warning";
}

function formatShortDate(timestamp: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(timestamp));
}

export function getFilterOptions(conversations: Conversation[]) {
  return {
    channels: Array.from(new Set(conversations.map((conversation) => conversation.channel))) as Channel[],
    topics: Array.from(new Set(conversations.map((conversation) => conversation.topic))) as Topic[],
    modelVersions: Array.from(
      new Set(conversations.map((conversation) => conversation.modelVersion)),
    ) as ModelVersion[],
  };
}

function isInRange(timestamp: string, dateRangeDays: number) {
  const latest = new Date("2026-04-08T23:59:59Z").getTime();
  const lowerBound = latest - (dateRangeDays - 1) * 24 * 60 * 60 * 1000;
  const point = new Date(timestamp).getTime();
  return point >= lowerBound && point <= latest;
}

export function filterConversations(conversations: Conversation[], filters: DashboardFilters) {
  return conversations.filter((conversation) => {
    if (!isInRange(conversation.timestamp, filters.dateRangeDays)) {
      return false;
    }

    if (filters.channel !== "all" && conversation.channel !== filters.channel) {
      return false;
    }

    if (filters.topic !== "all" && conversation.topic !== filters.topic) {
      return false;
    }

    if (filters.modelVersion !== "all" && conversation.modelVersion !== filters.modelVersion) {
      return false;
    }

    return true;
  });
}

export function buildMetricSummaries(
  current: Conversation[],
  previous: Conversation[],
): MetricSummary[] {
  const safeRate = (items: Conversation[], predicate: (conversation: Conversation) => boolean) =>
    items.length ? items.filter(predicate).length / items.length : 0;
  const average = (items: Conversation[], value: (conversation: Conversation) => number) =>
    items.length ? items.reduce((sum, item) => sum + value(item), 0) / items.length : 0;
  const delta = (currentValue: number, previousValue: number) => (currentValue - previousValue) * 100;

  const resolutionRate = safeRate(current, (conversation) => conversation.resolved);
  const previousResolutionRate = safeRate(previous, (conversation) => conversation.resolved);
  const handoffRate = safeRate(current, (conversation) => conversation.handoff);
  const previousHandoffRate = safeRate(previous, (conversation) => conversation.handoff);
  const actionFailureRate = safeRate(current, (conversation) => !conversation.actionSuccess);
  const previousActionFailureRate = safeRate(previous, (conversation) => !conversation.actionSuccess);
  const knowledgeGapRate = safeRate(current, (conversation) => conversation.failureReason === "knowledge_gap");
  const previousKnowledgeGapRate = safeRate(previous, (conversation) => conversation.failureReason === "knowledge_gap");
  const avgCsat = average(current, (conversation) => conversation.csat) / 5;
  const previousAvgCsat = average(previous, (conversation) => conversation.csat) / 5;
  const avgLatency = average(current, (conversation) => conversation.latencyMs);
  const previousAvgLatency = average(previous, (conversation) => conversation.latencyMs);

  return [
    (() => {
      const tone = resolutionRate >= previousResolutionRate ? "positive" : "negative";
      const deltaValue = Number(delta(resolutionRate, previousResolutionRate).toFixed(1));
      return {
      label: "Resolution rate",
      value: formatPercent(resolutionRate),
      delta: deltaValue,
      tone,
      severity: getMetricSeverity("Resolution rate", tone, Math.abs(deltaValue)),
      };
    })(),
    (() => {
      const tone = handoffRate <= previousHandoffRate ? "positive" : "negative";
      const deltaValue = Number(delta(handoffRate, previousHandoffRate).toFixed(1));
      return {
      label: "Handoff rate",
      value: formatPercent(handoffRate),
      delta: deltaValue,
      tone,
      severity: getMetricSeverity("Handoff rate", tone, Math.abs(deltaValue)),
      };
    })(),
    (() => {
      const tone = actionFailureRate <= previousActionFailureRate ? "positive" : "negative";
      const deltaValue = Number(delta(actionFailureRate, previousActionFailureRate).toFixed(1));
      return {
      label: "Action failure rate",
      value: formatPercent(actionFailureRate),
      delta: deltaValue,
      tone,
      severity: getMetricSeverity("Action failure rate", tone, Math.abs(deltaValue)),
      };
    })(),
    (() => {
      const tone = knowledgeGapRate <= previousKnowledgeGapRate ? "positive" : "negative";
      const deltaValue = Number(delta(knowledgeGapRate, previousKnowledgeGapRate).toFixed(1));
      return {
      label: "Knowledge gap rate",
      value: formatPercent(knowledgeGapRate),
      delta: deltaValue,
      tone,
      severity: getMetricSeverity("Knowledge gap rate", tone, Math.abs(deltaValue)),
      };
    })(),
    (() => {
      const tone = avgCsat >= previousAvgCsat ? "positive" : "negative";
      const deltaValue = Number(delta(avgCsat, previousAvgCsat).toFixed(1));
      return {
      label: "CSAT",
      value: formatPercent(avgCsat),
      delta: deltaValue,
      tone,
      severity: getMetricSeverity("CSAT", tone, Math.abs(deltaValue)),
      };
    })(),
    (() => {
      const tone = avgLatency <= previousAvgLatency ? "positive" : "negative";
      const deltaValue = Number(((avgLatency - previousAvgLatency) / 1000).toFixed(1));
      return {
      label: "Average latency",
      value: formatMs(avgLatency || 0),
      delta: deltaValue,
      tone,
      severity: getMetricSeverity("Average latency", tone, Math.abs(deltaValue)),
      };
    })(),
  ];
}

export function splitComparisonWindow(
  conversations: Conversation[],
  filters: DashboardFilters,
) {
  const current = filterConversations(conversations, filters);
  const previousFilters: DashboardFilters = {
    ...filters,
    dateRangeDays: filters.dateRangeDays,
  };

  const latest = new Date("2026-04-08T23:59:59Z").getTime();
  const currentLowerBound = latest - (filters.dateRangeDays - 1) * 24 * 60 * 60 * 1000;
  const previousLowerBound = currentLowerBound - filters.dateRangeDays * 24 * 60 * 60 * 1000;

  const previous = conversations.filter((conversation) => {
    const point = new Date(conversation.timestamp).getTime();
    if (point < previousLowerBound || point >= currentLowerBound) {
      return false;
    }

    if (previousFilters.channel !== "all" && conversation.channel !== previousFilters.channel) {
      return false;
    }

    if (previousFilters.topic !== "all" && conversation.topic !== previousFilters.topic) {
      return false;
    }

    if (
      previousFilters.modelVersion !== "all" &&
      conversation.modelVersion !== previousFilters.modelVersion
    ) {
      return false;
    }

    return true;
  });

  return { current, previous };
}

export function buildTrendSeries(conversations: Conversation[], filters: DashboardFilters) {
  const current = filterConversations(conversations, filters);
  const buckets = new Map<string, Conversation[]>();

  current.forEach((conversation) => {
    const key = conversation.timestamp.slice(0, 10);
    const existing = buckets.get(key) ?? [];
    existing.push(conversation);
    buckets.set(key, existing);
  });

  return Array.from(buckets.entries())
    .sort(([left], [right]) => (left < right ? -1 : 1))
    .map(([day, items]) => {
      const resolutionRate = items.filter((item) => item.resolved).length / items.length;
      const handoffRate = items.filter((item) => item.handoff).length / items.length;
      return {
        label: formatShortDate(`${day}T00:00:00Z`),
        resolutionRate,
        handoffRate,
      };
    });
}

export function buildTopicRows(conversations: Conversation[]) {
  const grouped = new Map<Topic, Conversation[]>();

  conversations.forEach((conversation) => {
    const items = grouped.get(conversation.topic) ?? [];
    items.push(conversation);
    grouped.set(conversation.topic, items);
  });

  return Array.from(grouped.entries())
    .map(([topic, items]) => ({
      topic,
      volume: items.length,
      resolutionRate: items.filter((item) => item.resolved).length / items.length,
      handoffRate: items.filter((item) => item.handoff).length / items.length,
      topFailure:
        items
          .filter((item) => item.failureReason)
          .reduce<Record<string, number>>((counts, item) => {
            counts[item.failureReason ?? ""] = (counts[item.failureReason ?? ""] ?? 0) + 1;
            return counts;
          }, {}),
    }))
    .map((row) => ({
      ...row,
      topFailure:
        Object.entries(row.topFailure).sort((left, right) => right[1] - left[1])[0]?.[0] ?? "none",
    }))
    .sort((left, right) => right.volume - left.volume);
}

export function buildFailureClusters(conversations: Conversation[]): FailureCluster[] {
  const failures = conversations.filter((conversation) => conversation.failureReason);
  const grouped = new Map<FailureReason, Conversation[]>();

  failures.forEach((conversation) => {
    const reason = conversation.failureReason as FailureReason;
    const items = grouped.get(reason) ?? [];
    items.push(conversation);
    grouped.set(reason, items);
  });

  return Array.from(grouped.entries())
    .map(([reason, items]) => ({
      reason,
      label: failureLabels[reason],
      count: items.length,
      share: failures.length ? items.length / failures.length : 0,
      exampleConversationId: items[0]?.id ?? "n/a",
      description: failureDescriptions[reason],
    }))
    .sort((left, right) => right.count - left.count);
}

export function buildNarrativeSummary(
  summaries: MetricSummary[],
  topicRows: Array<{
    topic: Topic;
    volume: number;
    resolutionRate: number;
    handoffRate: number;
    topFailure: string;
  }>,
) {
  const resolution = summaries.find((summary) => summary.label === "Resolution rate");
  const actionFailures = summaries.find((summary) => summary.label === "Action failure rate");
  const weakestTopic = [...topicRows].sort((left, right) => left.resolutionRate - right.resolutionRate)[0];

  if (!resolution || !actionFailures || !weakestTopic) {
    return "Performance is stable, but the selected slice does not have enough data to identify a clear root cause.";
  }

  const direction = resolution.delta < 0 ? "down" : "up";
  return `Resolution is ${direction} ${formatSignedPercent(resolution.delta)} versus the previous window. The biggest drag is ${weakestTopic.topic.toLowerCase()}, where ${weakestTopic.topFailure.replace("_", " ")} and rising action failures are driving transfers.`;
}

export function formatFailureLabel(reason: string) {
  if (reason === "none") {
    return "No dominant failure";
  }

  return failureLabels[reason as FailureReason] ?? reason;
}

export function getSampleConversations(conversations: Conversation[], topic?: Topic | "all") {
  const filtered = topic && topic !== "all"
    ? conversations.filter((conversation) => conversation.topic === topic)
    : conversations;
  return filtered.slice(0, 8);
}
