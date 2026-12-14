import { BadGatewayException, Inject, Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { z } from 'zod';
import { FEEDBACK_EXTRACTOR, type FeedbackExtractor } from './extractor';
import { FeedbackStore } from './feedback.store';
import { FeedbackContentSchema, FeedbackRecord, FeedbackRecordSchema } from './feedback.contract';

const MAX_ATTEMPTS = 2; // first try + one retry

@Injectable()
export class FeedbackService {
  private log = new Logger(FeedbackService.name);

  constructor(
    @Inject(FEEDBACK_EXTRACTOR) private extractor: FeedbackExtractor,
    private store: FeedbackStore,
  ) {}

  async submit(text: string): Promise<FeedbackRecord> {
    let issues: string | undefined;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      let raw: unknown;
      try {
        raw = await this.extractor.extract(text, issues);
      } catch (err) {
        // Network failure, timeout, rate limit, bad API key...
        this.log.error(`Model call failed: ${err instanceof Error ? err.message : 'unknown'}`);
        throw new BadGatewayException({
          code: 'MODEL_UNAVAILABLE',
          message: 'The AI model could not be reached. Please try again later.',
        });
      }

      const parsed = FeedbackContentSchema.safeParse(raw);

      if (parsed.success) {
        // The service, not the model, owns these fields.
        const record = FeedbackRecordSchema.parse({
          ...parsed.data,
          id: `fb_${randomUUID()}`,
          submittedAt: new Date().toISOString(),
          status: 'new',
          text,
        });
        return this.store.save(record);
      }

      issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
      // Log a truncated summary of the problem, never the raw model output.
      this.log.warn(`Invalid model output (attempt ${attempt}): ${issues.slice(0, 300)}`);
    }

    // Fail closed: never store or return unvalidated model output.
    throw new BadGatewayException({
      code: 'MODEL_OUTPUT_INVALID',
      message: 'The AI model returned output that did not match the contract.',
    });
  }

  list(): FeedbackRecord[] {
    // Output boundary: re-check everything leaving the service.
    return z.array(FeedbackRecordSchema).parse(this.store.list());
  }

  get(id: string) {
    return this.store.get(id);
  }
}