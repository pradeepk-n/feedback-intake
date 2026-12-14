import { z } from 'zod';

export const CategorySchema = z.enum(['bug', 'feature_request', 'praise', 'other']);
export const SentimentSchema = z.enum(['positive', 'neutral', 'negative']);
export const SeveritySchema = z.enum(['low', 'medium', 'high']);
export const StatusSchema = z.enum(['new', 'triaged', 'resolved']);

// What the MODEL may produce. Unknown keys are stripped, so the model
// can never inject id/status/submittedAt.
export const FeedbackContentSchema = z.object({
  category: CategorySchema,
  sentiment: SentimentSchema,
  severity: SeveritySchema,
  summary: z.string().trim().min(1).max(200),
  suggestedAction: z.string().trim().min(1).max(300),
});

// What the SERVICE owns and returns.
export const FeedbackRecordSchema = FeedbackContentSchema.extend({
  id: z.string().startsWith('fb_'),
  submittedAt: z.string().datetime(),
  status: StatusSchema,
  text: z.string().min(1).max(2000), // extension: keep the original input
});

// API input boundary.
export const SubmitFeedbackSchema = z.object({
  text: z.string().trim().min(1).max(2000),
});

export type FeedbackContent = z.infer<typeof FeedbackContentSchema>;
export type FeedbackRecord = z.infer<typeof FeedbackRecordSchema>;