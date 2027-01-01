import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { JobModule } from './job/job.module.js';
import { PrismaFilter } from './prisma/prisma.filter.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), JobModule, PrismaModule],
  controllers: [AppController],
  providers: [AppService, { provide: APP_FILTER, useClass: PrismaFilter }],
})
export class AppModule {}
