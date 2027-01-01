import { Controller, Get, INestApplication, Param } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaFilter } from './prisma.filter.js';

@Controller()
class ThrowingController {
  @Get('/:code')
  fail(@Param('code') code: string) {
    throw new Prisma.PrismaClientKnownRequestError('internal details', {
      code,
      clientVersion: 'test',
    });
  }
}

describe('PrismaFilter', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ThrowingController],
      providers: [{ provide: APP_FILTER, useClass: PrismaFilter }],
    }).compile();

    app = module.createNestApplication({ logger: false });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it.each([
    ['P2025', 404, 'Record not found'],
    ['P2002', 409, 'Unique constraint violated'],
    ['P2003', 409, 'Related record conflict'],
    ['P2024', 500, 'Internal server error'],
  ])('turns %s into a %i', async (code, statusCode, message) => {
    const response = await request(app.getHttpServer()).get(`/${code}`);

    expect(response.status).toBe(statusCode);
    expect(response.body).toMatchObject({ statusCode, message });
    expect(response.text).not.toContain('internal details');
  });
});
