import { Module } from '@nestjs/common';
import { AnthropicExtractor, FEEDBACK_EXTRACTOR, MockExtractor } from './extractor';
import { FeedbackController } from './feedback.controller';
import { FeedbackService } from './feedback.service';
import { FeedbackStore } from './feedback.store';

@Module({
  controllers: [FeedbackController],
  providers: [
    FeedbackService,
    FeedbackStore,
    {
      provide: FEEDBACK_EXTRACTOR,
      useFactory: () =>
        process.env.ANTHROPIC_API_KEY && process.env.AI_MODE !== 'mock'
          ? new AnthropicExtractor()
          : new MockExtractor(),
    },
  ],
})
export class FeedbackModule {}