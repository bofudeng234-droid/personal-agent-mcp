import type { CollaborationRecord, CollaborationRequestInput, FitEvaluation } from "@personal-agent/schemas";

const STRONG_FIT_TERMS = [
  "agent",
  "mcp",
  "automation",
  "automated",
  "workflow",
  "ai",
  "llm",
  "local model",
  "local llm",
  "computer vision",
  "vision",
  "video analysis",
  "football",
  "soccer",
  "sports video",
  "prototype",
  "mvp",
  "product",
  "python",
  "typescript",
  "数据处理",
  "自动化",
  "本地模型",
  "视觉",
  "计算机视觉",
  "足球",
  "视频分析",
  "产品原型"
];

const POOR_FIT_TERMS = [
  "legal advice",
  "medical advice",
  "financial advice",
  "full-time immediately",
  "违法",
  "灰产",
  "医疗建议",
  "法律建议",
  "金融建议",
  "低价赶工",
  "长期驻场"
];

export function evaluateFit(request: CollaborationRecord | CollaborationRequestInput): FitEvaluation {
  const text = `${request.topic} ${request.description}`.toLowerCase();
  const strongMatches = STRONG_FIT_TERMS.filter((term) => text.includes(term));
  const poorMatches = POOR_FIT_TERMS.filter((term) => text.includes(term));

  if (poorMatches.length > 0) {
    return {
      score: 20,
      recommendation: "poor_fit",
      reasons: [`Request contains poor-fit terms: ${poorMatches.join(", ")}.`],
      risks: ["This may require a professional boundary or explicit refusal."],
      suggestedNextStep: "Route to human review before responding."
    };
  }

  if (strongMatches.length >= 2) {
    return {
      score: 82,
      recommendation: "strong_fit",
      reasons: [`Matches core directions: ${strongMatches.join(", ")}.`],
      risks: ["Scope, timeline, and decision maker still need confirmation."],
      suggestedNextStep: "Prepare a short meeting brief and ask for approval to schedule."
    };
  }

  if (strongMatches.length === 1) {
    return {
      score: 64,
      recommendation: "possible_fit",
      reasons: [`Matches one relevant direction: ${strongMatches[0]}.`],
      risks: ["The request needs more detail before committing time."],
      suggestedNextStep: "Ask for project goal, expected output, timeline, and budget range."
    };
  }

  return {
    score: 48,
    recommendation: "needs_more_context",
    reasons: ["The request is understandable but does not yet map clearly to known strengths."],
    risks: ["Scheduling too early may waste focus without a concrete agenda."],
    suggestedNextStep: "Collect more context asynchronously before proposing meeting times."
  };
}
