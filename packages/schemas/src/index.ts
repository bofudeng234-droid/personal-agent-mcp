import { z } from "zod";

export const collaborationRequestSchema = z.object({
  name: z.string().min(1),
  organization: z.string().optional(),
  email: z.string().email().optional(),
  topic: z.string().min(1),
  description: z.string().min(10),
  budgetRange: z.string().optional(),
  timeline: z.string().optional(),
  preferredMeetingTimes: z.array(z.string()).default([]),
  source: z.string().default("mcp")
});

export type CollaborationRequestInput = z.infer<typeof collaborationRequestSchema>;

export const collaborationRecordSchema = collaborationRequestSchema.extend({
  id: z.string(),
  createdAt: z.string(),
  status: z.enum(["new", "needs_review", "approved", "declined"]).default("new")
});

export type CollaborationRecord = z.infer<typeof collaborationRecordSchema>;

export const fitEvaluationSchema = z.object({
  score: z.number().min(0).max(100),
  recommendation: z.enum(["strong_fit", "possible_fit", "needs_more_context", "poor_fit"]),
  reasons: z.array(z.string()),
  risks: z.array(z.string()),
  suggestedNextStep: z.string()
});

export type FitEvaluation = z.infer<typeof fitEvaluationSchema>;

export const opcVideoWorkflowShape = {
  idea: z.string().min(5).optional(),
  douyinProfileUrl: z.string().url().optional(),
  accountSnapshot: z
    .object({
      nickname: z.string().optional(),
      bio: z.string().optional(),
      recentTopics: z.array(z.string()).default([]),
      visibleMetrics: z.string().optional(),
      commonCommentQuestions: z.array(z.string()).default([]),
      observedContentStyle: z.string().optional()
    })
    .optional(),
  targetCustomer: z.string().min(2),
  offer: z.string().optional(),
  stage: z
    .enum(["idea", "validation", "selling", "operating"])
    .default("idea"),
  weeklyTimeBudget: z.string().optional(),
  shootingResources: z.array(z.string()).default(["phone"]),
  contentStyle: z
    .enum([
      "expert",
      "founder_diary",
      "case_study",
      "tutorial",
      "behind_the_scenes",
      "comparison",
      "customer_faq"
    ])
    .default("expert"),
  mainGoal: z
    .enum(["exposure", "leads", "trust", "recruitment", "sales", "investor_attention"])
    .default("exposure")
};

export const opcVideoWorkflowSchema = z.object(opcVideoWorkflowShape).refine((value) => value.idea || value.douyinProfileUrl || value.accountSnapshot, {
  message: "Provide at least one of idea, douyinProfileUrl, or accountSnapshot."
});

export type OpcVideoWorkflowInput = z.infer<typeof opcVideoWorkflowSchema>;

export function makeRequestId(date = new Date()): string {
  const stamp = date.toISOString().replace(/[-:.TZ]/g, "").slice(0, 14);
  const suffix = Math.random().toString(36).slice(2, 8);
  return `req_${stamp}_${suffix}`;
}
