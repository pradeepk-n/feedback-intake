import { FeedbackService } from './feedback.service';
export declare class FeedbackController {
    private svc;
    constructor(svc: FeedbackService);
    submit(body: {
        text: string;
    }): Promise<{
        category: "bug" | "feature_request" | "praise" | "other";
        sentiment: "positive" | "neutral" | "negative";
        severity: "low" | "medium" | "high";
        summary: string;
        suggestedAction: string;
        status: "new" | "triaged" | "resolved";
        id: string;
        submittedAt: string;
        text: string;
    }>;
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
    };
}
