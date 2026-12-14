import { Body, Controller, Get, NotFoundException, Param, Post } from '@nestjs/common';
import { z } from 'zod';
import { FeedbackService } from './feedback.service';
import { SubmitFeedbackSchema } from './feedback.contract';
import { ZodValidationPipe } from './zod-validation.pipe';

// Ids look like fb_ followed by a UUID.
const IdSchema = z.string().regex(/^fb_[0-9a-f-]{36}$/);

@Controller('feedback')
export class FeedbackController {
  constructor(private svc: FeedbackService) {}

  @Post()
  submit(@Body(new ZodValidationPipe(SubmitFeedbackSchema)) body: { text: string }) {
    return this.svc.submit(body.text);
  }

  @Get()
  list() {
    return this.svc.list();
  }

  @Get(':id')
  get(@Param('id', new ZodValidationPipe(IdSchema)) id: string) {
    const record = this.svc.get(id);
    if (!record) throw new NotFoundException({ code: 'NOT_FOUND' });
    return record;
  }
}