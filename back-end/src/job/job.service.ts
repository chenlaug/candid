import { Injectable, NotFoundException } from '@nestjs/common';
import { JobApplication } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { createJobDTO, updateJobDTO } from './DTO/JobDTO.js';

@Injectable()
export class JobService {
  constructor(private readonly prisma: PrismaService) {}

  async createJob(data: createJobDTO): Promise<JobApplication> {
    return await this.prisma.jobApplication.create({ data });
  }

  async getJob(): Promise<JobApplication[]> {
    return await this.prisma.jobApplication.findMany();
  }

  async updateJob(id: string, data: updateJobDTO): Promise<JobApplication> {
    return await this.prisma.jobApplication.update({
      where: { id },
      data,
    });
  }

  async deleteJob(id: string): Promise<JobApplication> {
    return await this.prisma.jobApplication.delete({
      where: { id },
    });
  }

  async getJobById(id: string): Promise<JobApplication> {
    const job = await this.prisma.jobApplication.findUnique({
      where: { id },
    });

    if (!job) {
      throw new NotFoundException('Job not found');
    }

    return job;
  }
}
