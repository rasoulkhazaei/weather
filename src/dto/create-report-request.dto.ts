import { IsString, IsEmail, IsOptional, IsEnum } from 'class-validator';

export class CreateReportRequestDto {
  @IsOptional()
  @IsString()
  requesterName?: string;

  @IsEmail()
  requesterEmail: string;

  @IsOptional()
  @IsString()
  stationId?: string;

  @IsString()
  reportType: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(['low', 'medium', 'high', 'urgent'])
  priority?: string;
}
