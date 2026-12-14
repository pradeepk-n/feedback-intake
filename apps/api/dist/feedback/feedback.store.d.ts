import { FeedbackRecord } from './feedback.contract';
export declare class FeedbackStore {
    private records;
    save(r: FeedbackRecord): {
        id: string;
        text: string;
        category: "bug" | "feature_request" | "praise" | "other";
        sentiment: "negative" | "positive" | "neutral";
        severity: "high" | "low" | "medium";
        summary: string;
        suggestedAction: string;
        status: "new" | "triaged" | "resolved";
        submittedAt: string;
    };
    get(id: string): {
        id: string;
        text: string;
        category: "bug" | "feature_request" | "praise" | "other";
        sentiment: "negative" | "positive" | "neutral";
        severity: "high" | "low" | "medium";
        summary: string;
        suggestedAction: string;
        status: "new" | "triaged" | "resolved";
        submittedAt: string;
    } | undefined;
    list(): {
        id: string;
        text: string;
        category: "bug" | "feature_request" | "praise" | "other";
        sentiment: "negative" | "positive" | "neutral";
        severity: "high" | "low" | "medium";
        summary: string;
        suggestedAction: string;
        status: "new" | "triaged" | "resolved";
        submittedAt: string;
    }[];
}
