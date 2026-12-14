import { type FeedbackExtractor } from './extractor';
import { FeedbackStore } from './feedback.store';
import { FeedbackRecord } from './feedback.contract';
export declare class FeedbackService {
    private extractor;
    private store;
    private log;
    constructor(extractor: FeedbackExtractor, store: FeedbackStore);
    submit(text: string): Promise<FeedbackRecord>;
    list(): {
        category: "bug" | "feature_request" | "praise" | "other";
        sentiment: "positive" | "neutral" | "negative";
        severity: "low" | "medium" | "high";
        summary: string;
        suggestedAction: string;
        status: "new" | "triaged" | "resolved";
        id: string;
        submittedAt: string;
        text: string;
    }[];
    get(id: string): {
        category: "bug" | "feature_request" | "praise" | "other";
        sentiment: "positive" | "neutral" | "negative";
        severity: "low" | "medium" | "high";
        summary: string;
        suggestedAction: string;
        status: "new" | "triaged" | "resolved";
        id: string;
        submittedAt: string;
        text: string;
    } | undefined;
}
