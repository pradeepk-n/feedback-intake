"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var FeedbackService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeedbackService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const zod_1 = require("zod");
const extractor_1 = require("./extractor");
const feedback_store_1 = require("./feedback.store");
const feedback_contract_1 = require("./feedback.contract");
const MAX_ATTEMPTS = 2;
let FeedbackService = FeedbackService_1 = class FeedbackService {
    extractor;
    store;
    log = new common_1.Logger(FeedbackService_1.name);
    constructor(extractor, store) {
        this.extractor = extractor;
        this.store = store;
    }
    async submit(text) {
        let issues;
        for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
            let raw;
            try {
                raw = await this.extractor.extract(text, issues);
            }
            catch (err) {
                this.log.error(`Model call failed: ${err instanceof Error ? err.message : 'unknown'}`);
                throw new common_1.BadGatewayException({
                    code: 'MODEL_UNAVAILABLE',
                    message: 'The AI model could not be reached. Please try again later.',
                });
            }
            const parsed = feedback_contract_1.FeedbackContentSchema.safeParse(raw);
            if (parsed.success) {
                const record = feedback_contract_1.FeedbackRecordSchema.parse({
                    ...parsed.data,
                    id: `fb_${(0, crypto_1.randomUUID)()}`,
                    submittedAt: new Date().toISOString(),
                    status: 'new',
                    text,
                });
                return this.store.save(record);
            }
            issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
            this.log.warn(`Invalid model output (attempt ${attempt}): ${issues.slice(0, 300)}`);
        }
        throw new common_1.BadGatewayException({
            code: 'MODEL_OUTPUT_INVALID',
            message: 'The AI model returned output that did not match the contract.',
        });
    }
    list() {
        return zod_1.z.array(feedback_contract_1.FeedbackRecordSchema).parse(this.store.list());
    }
    get(id) {
        return this.store.get(id);
    }
};
exports.FeedbackService = FeedbackService;
exports.FeedbackService = FeedbackService = FeedbackService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(extractor_1.FEEDBACK_EXTRACTOR)),
    __metadata("design:paramtypes", [Object, feedback_store_1.FeedbackStore])
], FeedbackService);
//# sourceMappingURL=feedback.service.js.map