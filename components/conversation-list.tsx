"use client";

import { Conversation } from "@/lib/data/types";

export function ConversationList({ conversations }: { conversations: Conversation[] }) {
  if (!conversations.length) {
    return (
      <div className="panel empty-state">
        <h3>No conversations found</h3>
        <p>Change one of the filters to inspect a different slice of the dataset.</p>
      </div>
    );
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <span className="section-kicker">Examples</span>
          <h3>Representative conversations</h3>
        </div>
      </div>
      <div className="conversation-list">
        {conversations.map((conversation) => (
          <article key={conversation.id} className="conversation-card">
            <div className="conversation-meta">
              <span>{conversation.topic}</span>
              <span>{conversation.channel}</span>
              <span>{conversation.modelVersion}</span>
            </div>
            <strong>{conversation.id}</strong>
            <p>{conversation.transcriptSnippet}</p>
            <div className="conversation-footer">
              <span>{conversation.resolved ? "Resolved" : conversation.handoff ? "Escalated" : "Open loop"}</span>
              <span>Confidence {(conversation.llmConfidence * 100).toFixed(0)}%</span>
              <span>Latency {(conversation.latencyMs / 1000).toFixed(1)}s</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
