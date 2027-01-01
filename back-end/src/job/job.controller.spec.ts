import { Test, TestingModule } from '@nestjs/testing';
import { JobController } from './job.controller.js';
import { JobService } from './job.service.js';

describe('JobController', () => {
  let controller: JobController;

  const job = { id: 'job-1', company: 'Acme', position: 'Developer' };
  const jobService = {
    createJob: vi.fn(),
    getJob: vi.fn(),
    getJobById: vi.fn(),
    updateJob: vi.fn(),
    deleteJob: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [JobController],
      providers: [{ provide: JobService, useValue: jobService }],
    }).compile();

    controller = module.get<JobController>(JobController);
  });

  it('createJob passes the body to the service', async () => {
    const data = { company: 'Acme', position: 'Developer' };
    jobService.createJob.mockResolvedValue(job);

    await expect(controller.createJob(data)).resolves.toEqual(job);
    expect(jobService.createJob).toHaveBeenCalledWith(data);
  });

  it('getAllJob returns the jobs from the service', async () => {
    jobService.getJob.mockResolvedValue([job]);

    await expect(controller.getAllJob()).resolves.toEqual([job]);
  });

  it('getJobById passes the id to the service', async () => {
    jobService.getJobById.mockResolvedValue(job);

    await expect(controller.getJobById('job-1')).resolves.toEqual(job);
    expect(jobService.getJobById).toHaveBeenCalledWith('job-1');
  });

  it('updateJob passes the id and the body to the service', async () => {
    const data = { company: 'Globex' };
    jobService.updateJob.mockResolvedValue({ ...job, ...data });

    await expect(controller.updateJob('job-1', data)).resolves.toEqual({
      ...job,
      ...data,
    });
    expect(jobService.updateJob).toHaveBeenCalledWith('job-1', data);
  });

  it('DeleteJob passes the id to the service', async () => {
    jobService.deleteJob.mockResolvedValue(job);

    await expect(controller.DeleteJob('job-1')).resolves.toEqual(job);
    expect(jobService.deleteJob).toHaveBeenCalledWith('job-1');
  });
});
