import { BadGatewayException, Inject, Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';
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
      const raw = await this.extractor.extract(text, issues);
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
      this.log.warn(`Invalid model output (attempt ${attempt}): ${issues}`);
    }

    // Fail closed: never store or return unvalidated model output.
    throw new BadGatewayException({
      code: 'MODEL_OUTPUT_INVALID',
      message: 'The AI model returned output that did not match the contract.',
    });
  }

  list() {
    return this.store.list();
  }

  get(id: string) {
    return this.store.get(id);
  }
}