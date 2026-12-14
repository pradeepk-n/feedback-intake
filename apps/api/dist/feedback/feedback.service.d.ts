import { type FeedbackExtractor } from './extractor';
import { FeedbackStore } from './feedback.store';
import { FeedbackRecord } from './feedback.contract';
export declare class FeedbackService {
    private extractor;
    private store;
    private log;
    constructor(extractor: FeedbackExtractor, store: FeedbackStore);
    submit(text: string): Promise<FeedbackRecord>;
    list(): FeedbackRecord[];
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
}
