export type Channel = "web" | "email" | "voice" | "whatsapp";

export type Topic =
  | "Refund status"
  | "Shipping delay"
  | "Subscription changes"
  | "Order cancellation"
  | "Billing dispute"
  | "Login issues"
  | "Address change"
  | "Returns policy";

export type FailureReason =
  | "knowledge_gap"
  | "action_timeout"
  | "policy_block"
  | "low_confidence"
  | "workflow_dead_end";

export type ModelVersion = "Atlas v4.1" | "Atlas v4.2";

export interface Conversation {
  id: string;
  timestamp: string;
  channel: Channel;
  topic: Topic;
  resolved: boolean;
  handoff: boolean;
  csat: number;
  latencyMs: number;
  knowledgeArticleId: string;
  actionId: string;
  actionSuccess: boolean;
  llmConfidence: number;
  failureReason: FailureReason | null;
  modelVersion: ModelVersion;
  transcriptSnippet: string;
}

export interface Recommendation {
  id: string;
  title: string;
  rationale: string;
  owner: "Support Ops" | "Knowledge Team" | "Engineering";
  priority: "High" | "Medium" | "Low";
  estimatedImpact: string;
  confidence: number;
  relatedTopic: Topic;
  relatedReason: FailureReason;
}

export interface DashboardFilters {
  dateRangeDays: 7 | 14 | 30;
  channel: "all" | Channel;
  topic: "all" | Topic;
  modelVersion: "all" | ModelVersion;
}

export interface MetricSummary {
  label: string;
  value: string;
  delta: number;
  tone: "positive" | "negative" | "neutral";
  severity: "healthy" | "warning" | "critical";
}

export interface FailureCluster {
  reason: FailureReason;
  label: string;
  count: number;
  share: number;
  exampleConversationId: string;
  description: string;
}
