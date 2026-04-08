import {
  Conversation,
  Recommendation,
  Topic,
  FailureReason,
  Channel,
  ModelVersion,
} from "@/lib/data/types";

const topicProfiles: Array<{
  topic: Topic;
  articleId: string;
  actionId: string;
  baseFailure: FailureReason | null;
  baseResolvedRate: number;
  baseActionSuccess: number;
}> = [
  {
    topic: "Refund status",
    articleId: "kb-refund-ops",
    actionId: "refund_lookup",
    baseFailure: "action_timeout",
    baseResolvedRate: 0.62,
    baseActionSuccess: 0.68,
  },
  {
    topic: "Shipping delay",
    articleId: "kb-shipping-delays",
    actionId: "shipment_eta",
    baseFailure: "knowledge_gap",
    baseResolvedRate: 0.58,
    baseActionSuccess: 0.82,
  },
  {
    topic: "Subscription changes",
    articleId: "kb-subscription-change",
    actionId: "subscription_update",
    baseFailure: "workflow_dead_end",
    baseResolvedRate: 0.74,
    baseActionSuccess: 0.86,
  },
  {
    topic: "Order cancellation",
    articleId: "kb-order-cancel",
    actionId: "cancel_order",
    baseFailure: "policy_block",
    baseResolvedRate: 0.66,
    baseActionSuccess: 0.8,
  },
  {
    topic: "Billing dispute",
    articleId: "kb-billing-dispute",
    actionId: "billing_case_open",
    baseFailure: "low_confidence",
    baseResolvedRate: 0.64,
    baseActionSuccess: 0.76,
  },
  {
    topic: "Login issues",
    articleId: "kb-login-recovery",
    actionId: "identity_reset",
    baseFailure: null,
    baseResolvedRate: 0.85,
    baseActionSuccess: 0.92,
  },
  {
    topic: "Address change",
    articleId: "kb-address-change",
    actionId: "address_update",
    baseFailure: null,
    baseResolvedRate: 0.83,
    baseActionSuccess: 0.9,
  },
  {
    topic: "Returns policy",
    articleId: "kb-returns-policy",
    actionId: "return_label",
    baseFailure: "knowledge_gap",
    baseResolvedRate: 0.72,
    baseActionSuccess: 0.84,
  },
];

const channels: Channel[] = ["web", "email", "voice", "whatsapp"];
const modelVersions: ModelVersion[] = ["Atlas v4.1", "Atlas v4.2"];

const failureCopy: Record<FailureReason, string> = {
  knowledge_gap: "The answer cited a policy article but failed to address the customer's specific scenario.",
  action_timeout: "The backend action took too long and the assistant fell back to generic guidance.",
  policy_block: "The workflow hit a policy edge case and transferred without closing the request.",
  low_confidence: "The model detected ambiguity and asked follow-up questions without reaching resolution.",
  workflow_dead_end: "The playbook completed the known steps but did not offer the next valid path.",
};

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function makeTimestamp(dayOffset: number, slot: number) {
  const base = new Date("2026-04-08T16:00:00Z");
  base.setUTCDate(base.getUTCDate() - dayOffset);
  base.setUTCHours(14 + (slot % 8), (slot * 7) % 60, 0, 0);
  return base.toISOString();
}

function conversationSnippet(topic: Topic, failureReason: FailureReason | null) {
  if (!failureReason) {
    return `Customer contacted support about ${topic.toLowerCase()} and completed the flow without escalation.`;
  }

  return `${topic} request stalled because ${failureCopy[failureReason].toLowerCase()}`;
}

export function getMockConversations(): Conversation[] {
  const conversations: Conversation[] = [];

  for (let day = 0; day < 20; day += 1) {
    const degradedWeek = day <= 6;

    topicProfiles.forEach((profile, topicIndex) => {
      const dailyVolume = degradedWeek && (profile.topic === "Refund status" || profile.topic === "Shipping delay")
        ? 4
        : 2;

      for (let slot = 0; slot < dailyVolume; slot += 1) {
        const id = `conv-${day}-${topicIndex}-${slot}`;
        const channel = channels[(day + topicIndex + slot) % channels.length];
        const modelVersion = degradedWeek && slot % 2 === 0 ? "Atlas v4.2" : modelVersions[(day + slot) % modelVersions.length];
        const failureBias =
          degradedWeek && profile.baseFailure
            ? 0.28
            : profile.baseFailure
              ? 0.14
              : 0.06;
        const failureTriggered = ((day * 3 + topicIndex * 5 + slot * 7) % 100) / 100 < failureBias;
        const failureReason = failureTriggered ? profile.baseFailure ?? "low_confidence" : null;
        const actionSuccess = profile.actionId === "refund_lookup"
          ? ((day + slot + topicIndex) % 5 !== 0)
          : ((day + slot + topicIndex) % 9 !== 0);
        const resolvedRate = degradedWeek && profile.topic === "Shipping delay"
          ? profile.baseResolvedRate - 0.12
          : degradedWeek && profile.topic === "Refund status"
            ? profile.baseResolvedRate - 0.16
            : profile.baseResolvedRate;
        const resolved = !failureReason && actionSuccess && ((day + topicIndex + slot) % 100) / 100 < resolvedRate;
        const handoff = !resolved && (((day * 11) + topicIndex + slot) % 3 === 0);
        const csat = resolved ? 4 + ((day + slot) % 2) : handoff ? 2 : 3;
        const latencyMsBase = degradedWeek && profile.topic === "Refund status" ? 6200 : 3400;
        const latencyMs = latencyMsBase + ((topicIndex + slot + day) % 6) * 420;
        const llmConfidence = clamp(
          failureReason === "low_confidence"
            ? 0.41 + ((day + slot) % 4) * 0.06
            : 0.68 + ((day + topicIndex + slot) % 5) * 0.05,
          0.36,
          0.94,
        );

        conversations.push({
          id,
          timestamp: makeTimestamp(day, topicIndex * 2 + slot),
          channel,
          topic: profile.topic,
          resolved,
          handoff,
          csat,
          latencyMs,
          knowledgeArticleId: profile.articleId,
          actionId: profile.actionId,
          actionSuccess: actionSuccess && profile.baseActionSuccess > 0.7,
          llmConfidence,
          failureReason,
          modelVersion,
          transcriptSnippet: conversationSnippet(profile.topic, failureReason),
        });
      }
    });
  }

  return conversations.sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1));
}

export const mockRecommendations: Recommendation[] = [
  {
    id: "rec-refund-timeout",
    title: "Reduce refund lookup timeout before wider Atlas v4.2 rollout",
    rationale: "Refund status failures are concentrated in sessions where the action exceeds 6 seconds, and handoffs rose sharply in the last 7 days.",
    owner: "Engineering",
    priority: "High",
    estimatedImpact: "+6.2 pts resolution on Refund status",
    confidence: 0.91,
    relatedTopic: "Refund status",
    relatedReason: "action_timeout",
  },
  {
    id: "rec-shipping-refresh",
    title: "Rewrite shipping delay article for carrier-specific exceptions",
    rationale: "The agent often cites the correct article but misses exception handling for delayed international carriers.",
    owner: "Knowledge Team",
    priority: "High",
    estimatedImpact: "-18% handoffs for Shipping delay",
    confidence: 0.87,
    relatedTopic: "Shipping delay",
    relatedReason: "knowledge_gap",
  },
  {
    id: "rec-cancel-playbook",
    title: "Add a policy-safe cancellation fallback before agent handoff",
    rationale: "Order cancellation conversations hit a policy branch with no compliant next step, creating avoidable transfers.",
    owner: "Support Ops",
    priority: "Medium",
    estimatedImpact: "+3.1 pts containment",
    confidence: 0.74,
    relatedTopic: "Order cancellation",
    relatedReason: "policy_block",
  },
  {
    id: "rec-dispute-routing",
    title: "Route ambiguous billing disputes to a clarifying mini-flow",
    rationale: "Billing disputes show repeated low-confidence loops before resolution or escalation.",
    owner: "Support Ops",
    priority: "Medium",
    estimatedImpact: "+4.4 pts CSAT",
    confidence: 0.69,
    relatedTopic: "Billing dispute",
    relatedReason: "low_confidence",
  },
  {
    id: "rec-subscription-next-step",
    title: "Extend subscription playbook with a prorated-plan decision path",
    rationale: "Subscription change requests succeed until they hit plan migration edge cases, then drop into a dead end.",
    owner: "Knowledge Team",
    priority: "Low",
    estimatedImpact: "+2.1 pts resolution",
    confidence: 0.63,
    relatedTopic: "Subscription changes",
    relatedReason: "workflow_dead_end",
  },
];
