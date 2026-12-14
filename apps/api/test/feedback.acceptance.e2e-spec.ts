import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { FEEDBACK_EXTRACTOR } from '../src/feedback/extractor';
import { FeedbackRecordSchema } from '../src/feedback/feedback.contract';


jest.setTimeout(30000)
// A valid answer, as the AI model would return it.
const valid = {
  category: 'bug',
  sentiment: 'negative',
  severity: 'high',
  summary: 'Export crashes the app',
  suggestedAction: 'Reproduce and fix the export crash',
};

// Builds the app with a FAKE AI model that returns whatever we tell it to.
// The model returns responses[0] on call 1, responses[1] on call 2, and
// keeps repeating the last one after that.
async function appWith(responses: unknown[]) {
  let n = 0;
  const extract = jest.fn(async () => responses[Math.min(n++, responses.length - 1)]);
  const mod = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(FEEDBACK_EXTRACTOR)
    .useValue({ extract })
    .compile();
  const app: INestApplication = mod.createNestApplication();
  await app.init();
  return { app, extract };
}

describe('Feedback intake acceptance', () => {
  it('S1 Valid submission produces a conforming record', async () => {
    const { app } = await appWith([valid]);
    const res = await request(app.getHttpServer())
      .post('/feedback')
      .send({ text: 'Export crashes the app every time' })
      .expect(201);
    expect(FeedbackRecordSchema.safeParse(res.body).success).toBe(true);
    expect(res.body.status).toBe('new');
    await request(app.getHttpServer()).get(`/feedback/${res.body.id}`).expect(200);
  });

  it('S2 Model returns a value outside the contract', async () => {
    const { app, extract } = await appWith([{ ...valid, category: 'complaint' }]);
    const res = await request(app.getHttpServer())
      .post('/feedback')
      .send({ text: 'Anything' })
      .expect(502);
    expect(res.body.code).toBe('MODEL_OUTPUT_INVALID');
    expect(extract).toHaveBeenCalledTimes(2); // first attempt + one retry
    const list = await request(app.getHttpServer()).get('/feedback').expect(200);
    expect(list.body).toHaveLength(0); // nothing stored
  });

  it('S3 Model returns non-JSON', async () => {
    const { app } = await appWith(["Sorry, I can't help with that"]);
    const res = await request(app.getHttpServer())
      .post('/feedback')
      .send({ text: 'Anything' })
      .expect(502);
    expect(res.body.code).toBe('MODEL_OUTPUT_INVALID');
  });

  it('S4 Model cannot set service-owned fields', async () => {
    const { app } = await appWith([{ ...valid, id: 'evil', status: 'resolved' }]);
    const res = await request(app.getHttpServer())
      .post('/feedback')
      .send({ text: 'Anything' })
      .expect(201);
    expect(res.body.id).not.toBe('evil');
    expect(res.body.status).toBe('new');
  });

  it('S5 Invalid input is rejected at the API boundary', async () => {
    const { app, extract } = await appWith([valid]);
    for (const text of ['', '   ', 'x'.repeat(2001)]) {
      const res = await request(app.getHttpServer()).post('/feedback').send({ text }).expect(400);
      expect(res.body.code).toBe('VALIDATION_FAILED');
    }
    expect(extract).not.toHaveBeenCalled(); // the AI was never called
  });

    it('H1 Model is unreachable', async () => {
    const extract = jest.fn(async () => {
      throw new Error('network down');
    });
    const mod = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(FEEDBACK_EXTRACTOR)
      .useValue({ extract })
      .compile();
    const app: INestApplication = mod.createNestApplication();
    await app.init();

    const res = await request(app.getHttpServer())
      .post('/feedback')
      .send({ text: 'Anything' })
      .expect(502);
    expect(res.body.code).toBe('MODEL_UNAVAILABLE');
    const list = await request(app.getHttpServer()).get('/feedback').expect(200);
    expect(list.body).toHaveLength(0);
  });
});