import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { JobService } from './job.service.js';

describe('JobService', () => {
  let service: JobService;

  const job = { id: 'job-1', company: 'Acme', position: 'Developer' };
  const jobApplication = {
    create: vi.fn(),
    findMany: vi.fn(),
    findUniqueOrThrow: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JobService,
        { provide: PrismaService, useValue: { jobApplication } },
      ],
    }).compile();

    service = module.get<JobService>(JobService);
  });

  it('creates a job with the given data', async () => {
    const data = { company: 'Acme', position: 'Developer' };
    jobApplication.create.mockResolvedValue(job);

    await expect(service.createJob(data)).resolves.toEqual(job);
    expect(jobApplication.create).toHaveBeenCalledWith({ data });
  });

  it('returns all jobs', async () => {
    jobApplication.findMany.mockResolvedValue([job]);

    await expect(service.getJob()).resolves.toEqual([job]);
  });

  it('returns the job matching the id', async () => {
    jobApplication.findUniqueOrThrow.mockResolvedValue(job);

    await expect(service.getJobById('job-1')).resolves.toEqual(job);
    expect(jobApplication.findUniqueOrThrow).toHaveBeenCalledWith({
      where: { id: 'job-1' },
    });
  });

  it('updates only the job matching the id', async () => {
    const data = { status: 'APPLIED' as const };
    jobApplication.update.mockResolvedValue({ ...job, ...data });

    await expect(service.updateJob('job-1', data)).resolves.toEqual({
      ...job,
      ...data,
    });
    expect(jobApplication.update).toHaveBeenCalledWith({
      where: { id: 'job-1' },
      data,
    });
  });

  it('deletes only the job matching the id', async () => {
    jobApplication.delete.mockResolvedValue(job);

    await expect(service.deleteJob('job-1')).resolves.toEqual(job);
    expect(jobApplication.delete).toHaveBeenCalledWith({
      where: { id: 'job-1' },
    });
  });

  it('lets Prisma errors through for the filter to handle', async () => {
    const error = new Error('prisma error');
    jobApplication.findUniqueOrThrow.mockRejectedValue(error);

    await expect(service.getJobById('missing')).rejects.toBe(error);
  });
});
