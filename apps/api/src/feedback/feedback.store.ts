import { Injectable } from '@nestjs/common';
import { FeedbackRecord } from './feedback.contract';

@Injectable()
export class FeedbackStore {
  private records = new Map<string, FeedbackRecord>();

  save(r: FeedbackRecord) {
    this.records.set(r.id, r);
    return r;
  }

  get(id: string) {
    return this.records.get(id);
  }

  list() {
    // Newest first
    return [...this.records.values()].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  }
}