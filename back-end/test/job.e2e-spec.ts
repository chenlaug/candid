import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { Prisma } from './../src/generated/prisma/client.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

// The whole app runs except the database: PrismaService is replaced,
// so these tests never touch the development data.
describe('JobController (e2e)', () => {
  let app: INestApplication<App>;

  const job = { id: 'job-1', company: 'Acme', position: 'Developer' };
  const jobApplication = {
    create: vi.fn(),
    findMany: vi.fn(),
    findUniqueOrThrow: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };
  const notFound = new Prisma.PrismaClientKnownRequestError('not found', {
    code: 'P2025',
    clientVersion: 'test',
  });

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({ jobApplication })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /job creates a job', async () => {
    const data = { company: 'Acme', position: 'Developer' };
    jobApplication.create.mockResolvedValue(job);

    await request(app.getHttpServer())
      .post('/job')
      .send(data)
      .expect(201)
      .expect(job);
    expect(jobApplication.create).toHaveBeenCalledWith({ data });
  });

  it('POST /job trims text and converts appliedAt to a Date', async () => {
    jobApplication.create.mockResolvedValue(job);

    await request(app.getHttpServer())
      .post('/job')
      .send({
        company: ' Acme ',
        position: 'Developer',
        url: 'https://acme.com/jobs/1',
        appliedAt: '2026-12-31',
      })
      .expect(201);
    expect(jobApplication.create).toHaveBeenCalledWith({
      data: {
        company: 'Acme',
        position: 'Developer',
        url: 'https://acme.com/jobs/1',
        appliedAt: new Date('2026-12-31'),
      },
    });
  });

  it.each([
    ['a missing company', { company: undefined }],
    ['a blank company', { company: '   ' }],
    ['an invalid url', { url: 'acme' }],
    ['an unknown status', { status: 'NOPE' }],
    ['a null status', { status: null }],
    ['an invalid date', { appliedAt: 'yesterday' }],
    ['a field managed by the database', { id: 'custom' }],
  ])('POST /job rejects %s', async (_, override) => {
    await request(app.getHttpServer())
      .post('/job')
      .send({ company: 'Acme', position: 'Developer', ...override })
      .expect(400);
    expect(jobApplication.create).not.toHaveBeenCalled();
  });

  it('PATCH /job/:id clears nullable fields with null', async () => {
    const data = { url: null, appliedAt: null, notes: null };
    jobApplication.update.mockResolvedValue(job);

    await request(app.getHttpServer())
      .patch('/job/job-1')
      .send(data)
      .expect(200);
    expect(jobApplication.update).toHaveBeenCalledWith({
      where: { id: 'job-1' },
      data,
    });
  });

  it('PATCH /job/:id rejects null for a required field', async () => {
    await request(app.getHttpServer())
      .patch('/job/job-1')
      .send({ company: null })
      .expect(400);
    expect(jobApplication.update).not.toHaveBeenCalled();
  });

  it('GET /job lists the jobs', async () => {
    jobApplication.findMany.mockResolvedValue([job]);

    await request(app.getHttpServer()).get('/job').expect(200).expect([job]);
  });

  it('GET /job/:id returns a job', async () => {
    jobApplication.findUniqueOrThrow.mockResolvedValue(job);

    await request(app.getHttpServer())
      .get('/job/job-1')
      .expect(200)
      .expect(job);
  });

  it('PATCH /job/:id updates a job', async () => {
    const data = { status: 'APPLIED' };
    jobApplication.update.mockResolvedValue({ ...job, ...data });

    await request(app.getHttpServer())
      .patch('/job/job-1')
      .send(data)
      .expect(200)
      .expect({ ...job, ...data });
    expect(jobApplication.update).toHaveBeenCalledWith({
      where: { id: 'job-1' },
      data,
    });
  });

  it('DELETE /job/:id deletes a job', async () => {
    jobApplication.delete.mockResolvedValue(job);

    await request(app.getHttpServer())
      .delete('/job/job-1')
      .expect(200)
      .expect(job);
    expect(jobApplication.delete).toHaveBeenCalledWith({
      where: { id: 'job-1' },
    });
  });

  it.each([
    ['get', 'findUniqueOrThrow'],
    ['patch', 'update'],
    ['delete', 'delete'],
  ] as const)(
    '%s /job/:id returns 404 for an unknown id',
    async (verb, method) => {
      jobApplication[method].mockRejectedValue(notFound);

      const response = await request(app.getHttpServer())[verb]('/job/missing');

      expect(response.status).toBe(404);
      expect(response.body).toMatchObject({ message: 'Record not found' });
    },
  );
});
