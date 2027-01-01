import { Transform, Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { Status } from '../../generated/prisma/enums.js';

const Trim = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  );

// The field can be left out, but null is rejected (the column is NOT NULL).
// @IsOptional() also lets null through, so it is kept for nullable columns.
const IsOmittable = () =>
  ValidateIf((_, value: unknown) => value !== undefined);

export class CreateJobDTO {
  @Trim()
  @IsString()
  @Length(1, 200)
  company: string;

  @Trim()
  @IsString()
  @Length(1, 200)
  position: string;

  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  @MaxLength(2048)
  url?: string | null;

  @IsOmittable()
  @IsEnum(Status)
  status?: Status;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  appliedAt?: Date | null;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  notes?: string | null;
}

export class UpdateJobDTO {
  @IsOmittable()
  @Trim()
  @IsString()
  @Length(1, 200)
  company?: string;

  @IsOmittable()
  @Trim()
  @IsString()
  @Length(1, 200)
  position?: string;

  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  @MaxLength(2048)
  url?: string | null;

  @IsOmittable()
  @IsEnum(Status)
  status?: Status;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  appliedAt?: Date | null;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  notes?: string | null;
}
