import { z } from 'zod';
export declare const CategorySchema: z.ZodEnum<["bug", "feature_request", "praise", "other"]>;
export declare const SentimentSchema: z.ZodEnum<["positive", "neutral", "negative"]>;
export declare const SeveritySchema: z.ZodEnum<["low", "medium", "high"]>;
export declare const StatusSchema: z.ZodEnum<["new", "triaged", "resolved"]>;
export declare const FeedbackContentSchema: z.ZodObject<{
    category: z.ZodEnum<["bug", "feature_request", "praise", "other"]>;
    sentiment: z.ZodEnum<["positive", "neutral", "negative"]>;
    severity: z.ZodEnum<["low", "medium", "high"]>;
    summary: z.ZodString;
    suggestedAction: z.ZodString;
}, "strip", z.ZodTypeAny, {
    category: "bug" | "feature_request" | "praise" | "other";
    sentiment: "negative" | "positive" | "neutral";
    severity: "high" | "low" | "medium";
    summary: string;
    suggestedAction: string;
}, {
    category: "bug" | "feature_request" | "praise" | "other";
    sentiment: "negative" | "positive" | "neutral";
    severity: "high" | "low" | "medium";
    summary: string;
    suggestedAction: string;
}>;
export declare const FeedbackRecordSchema: z.ZodObject<{
    category: z.ZodEnum<["bug", "feature_request", "praise", "other"]>;
    sentiment: z.ZodEnum<["positive", "neutral", "negative"]>;
    severity: z.ZodEnum<["low", "medium", "high"]>;
    summary: z.ZodString;
    suggestedAction: z.ZodString;
} & {
    id: z.ZodString;
    submittedAt: z.ZodString;
    status: z.ZodEnum<["new", "triaged", "resolved"]>;
    text: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
    text: string;
    category: "bug" | "feature_request" | "praise" | "other";
    sentiment: "negative" | "positive" | "neutral";
    severity: "high" | "low" | "medium";
    summary: string;
    suggestedAction: string;
    status: "new" | "triaged" | "resolved";
    submittedAt: string;
}, {
    id: string;
    text: string;
    category: "bug" | "feature_request" | "praise" | "other";
    sentiment: "negative" | "positive" | "neutral";
    severity: "high" | "low" | "medium";
    summary: string;
    suggestedAction: string;
    status: "new" | "triaged" | "resolved";
    submittedAt: string;
}>;
export declare const SubmitFeedbackSchema: z.ZodObject<{
    text: z.ZodString;
}, "strip", z.ZodTypeAny, {
    text: string;
}, {
    text: string;
}>;
export type FeedbackContent = z.infer<typeof FeedbackContentSchema>;
export type FeedbackRecord = z.infer<typeof FeedbackRecordSchema>;
