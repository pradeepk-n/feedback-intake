"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubmitFeedbackSchema = exports.FeedbackRecordSchema = exports.FeedbackContentSchema = exports.StatusSchema = exports.SeveritySchema = exports.SentimentSchema = exports.CategorySchema = void 0;
const zod_1 = require("zod");
exports.CategorySchema = zod_1.z.enum(['bug', 'feature_request', 'praise', 'other']);
exports.SentimentSchema = zod_1.z.enum(['positive', 'neutral', 'negative']);
exports.SeveritySchema = zod_1.z.enum(['low', 'medium', 'high']);
exports.StatusSchema = zod_1.z.enum(['new', 'triaged', 'resolved']);
exports.FeedbackContentSchema = zod_1.z.object({
    category: exports.CategorySchema,
    sentiment: exports.SentimentSchema,
    severity: exports.SeveritySchema,
    summary: zod_1.z.string().trim().min(1).max(200),
    suggestedAction: zod_1.z.string().trim().min(1).max(300),
});
exports.FeedbackRecordSchema = exports.FeedbackContentSchema.extend({
    id: zod_1.z.string().startsWith('fb_'),
    submittedAt: zod_1.z.string().datetime(),
    status: exports.StatusSchema,
    text: zod_1.z.string().min(1).max(2000),
});
exports.SubmitFeedbackSchema = zod_1.z.object({
    text: zod_1.z.string().trim().min(1).max(2000),
});
//# sourceMappingURL=feedback.contract.js.map