export declare const FEEDBACK_EXTRACTOR: unique symbol;
export interface FeedbackExtractor {
    extract(text: string, previousIssues?: string): Promise<unknown>;
}
export declare class AnthropicExtractor implements FeedbackExtractor {
    private client;
    extract(text: string, previousIssues?: string): Promise<unknown>;
}
export declare class MockExtractor implements FeedbackExtractor {
    extract(text: string): Promise<{
        category: string;
        sentiment: string;
        severity: string;
        summary: string;
        suggestedAction: string;
    }>;
}
