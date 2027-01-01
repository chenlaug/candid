import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { JobController } from './job.controller.js';
import { JobService } from './job.service.js';

@Module({
  imports: [PrismaModule],
  providers: [JobService],
  controllers: [JobController],
})
export class JobModule {}
