import { PartialType } from '@nestjs/mapped-types';
import { CreateReportRequestDto } from './create-report-request.dto';
import { IsOptional, IsEnum, IsString, IsDateString } from 'class-validator';

export class UpdateReportRequestDto extends PartialType(
  CreateReportRequestDto,
) {
  @IsOptional()
  @IsEnum(['pending', 'in-progress', 'resolved', 'closed'])
  status?: string;

  @IsOptional()
  @IsString()
  assignedTo?: string;

  @IsOptional()
  @IsDateString()
  resolvedAt?: string;
}
