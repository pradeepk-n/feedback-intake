import { FeedbackService } from './feedback.service';
export declare class FeedbackController {
    private svc;
    constructor(svc: FeedbackService);
    submit(body: {
        text: string;
    }): Promise<{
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
    };
}
