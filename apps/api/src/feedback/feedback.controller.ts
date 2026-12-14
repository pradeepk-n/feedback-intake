import { Body, Controller, Get, NotFoundException, Param, Post } from '@nestjs/common';
import { FeedbackService } from './feedback.service';
import { SubmitFeedbackSchema } from './feedback.contract';
import { ZodValidationPipe } from './zod-validation.pipe';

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
  get(@Param('id') id: string) {
    const record = this.svc.get(id);
    if (!record) throw new NotFoundException({ code: 'NOT_FOUND' });
    return record;
  }
}