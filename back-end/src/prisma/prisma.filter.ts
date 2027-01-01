import {
  ArgumentsHost,
  Catch,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';

@Catch(PrismaClientKnownRequestError)
export class PrismaFilter extends BaseExceptionFilter {
  catch(exception: PrismaClientKnownRequestError, host: ArgumentsHost) {
    switch (exception.code) {
      case 'P2025':
        super.catch(new NotFoundException('Record not found'), host);
        break;
      case 'P2002':
        super.catch(new ConflictException('Unique constraint violated'), host);
        break;
      case 'P2003':
        super.catch(new ConflictException('Related record conflict'), host);
        break;
      default:
        super.catch(exception, host);
        break;
    }
  }
}
