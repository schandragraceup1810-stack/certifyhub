import 'reflect-metadata';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';

process.env.DATABASE_PATH = ':memory:';
process.env.JWT_SECRET = 'test-secret';

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

describe('CertifyHub API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects unauthenticated access to protected routes', async () => {
    await request(app.getHttpServer()).get('/events').expect(401);
  });

  it('registers, logs in, and completes the full certificate generation flow', async () => {
    // Register an admin and a staff member
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'admin@certifyhub.dev', password: 'secret123', role: 'ADMIN' })
      .expect(201);
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'staff@certifyhub.dev', password: 'secret123', role: 'STAFF' })
      .expect(201);

    const adminLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@certifyhub.dev', password: 'secret123' })
      .expect(201);
    const adminToken = adminLogin.body.accessToken;
    expect(adminToken).toBeDefined();

    const staffLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'staff@certifyhub.dev', password: 'secret123' })
      .expect(201);
    const staffToken = staffLogin.body.accessToken;

    // Create an event
    const eventRes = await request(app.getHttpServer())
      .post('/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Cloud Fundamentals Workshop', description: 'A 2-day workshop' })
      .expect(201);
    const eventId = eventRes.body.id;

    // Staff cannot delete events (admin-only)
    await request(app.getHttpServer())
      .delete(`/events/${eventId}`)
      .set('Authorization', `Bearer ${staffToken}`)
      .expect(403);

    // Bulk add participants
    const addRes = await request(app.getHttpServer())
      .post(`/events/${eventId}/participants`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        participants: [
          { name: 'Asha Menon', email: 'asha@example.com' },
          { name: 'Ravi Kumar', email: 'ravi@example.com' },
        ],
      })
      .expect(201);
    expect(addRes.body).toHaveLength(2);
    const code = addRes.body[0].code;

    // Trigger the background generation job
    const jobRes = await request(app.getHttpServer())
      .post(`/events/${eventId}/generate`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(201);
    const jobId = jobRes.body.jobId;
    expect(jobRes.body.total).toBe(2);

    // Poll job status until done
    let status = jobRes.body.status;
    for (let i = 0; i < 20 && status !== 'done'; i++) {
      await sleep(200);
      const poll = await request(app.getHttpServer())
        .get(`/jobs/${jobId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      status = poll.body.status;
    }
    expect(status).toBe('done');

    // Public lookup — no auth required
    const lookup = await request(app.getHttpServer()).get(`/certificates/${code}`).expect(200);
    expect(lookup.body.ready).toBe(true);

    // Public download — no auth required
    const download = await request(app.getHttpServer())
      .get(`/certificates/${code}/download`)
      .expect(200);
    expect(download.headers['content-type']).toContain('application/pdf');

    // Admin can delete the event
    await request(app.getHttpServer())
      .delete(`/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
  }, 20000);
});
