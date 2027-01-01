import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { JobApplication } from '../generated/prisma/client.js';
import { CreateJobDTO, UpdateJobDTO } from './DTO/JobDTO.js';
import { JobService } from './job.service.js';

@Controller('job')
export class JobController {
  constructor(private readonly jobService: JobService) {}

  @Post('')
  async createJob(@Body() data: CreateJobDTO): Promise<JobApplication> {
    return await this.jobService.createJob(data);
  }

  @Get('')
  async getAllJob(): Promise<JobApplication[]> {
    return await this.jobService.getJob();
  }

  @Get('/:id')
  async getJobById(@Param('id') id: string): Promise<JobApplication> {
    return await this.jobService.getJobById(id);
  }

  @Patch('/:id')
  async updateJob(
    @Param('id') id: string,
    @Body() data: UpdateJobDTO,
  ): Promise<JobApplication> {
    return await this.jobService.updateJob(id, data);
  }

  @Delete('/:id')
  async DeleteJob(@Param('id') id: string): Promise<JobApplication> {
    return await this.jobService.deleteJob(id);
  }
}
