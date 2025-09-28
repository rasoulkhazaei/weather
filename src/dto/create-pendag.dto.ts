import { IsString, IsNumber, IsOptional, IsDateString } from 'class-validator';

export class CreatePendagDto {
  @IsString()
  stationId: string;

  @IsOptional()
  @IsString()
  stationName?: string;

  @IsOptional()
  @IsString()
  stationNameFarsi?: string;

  @IsOptional()
  @IsString()
  otherdata?: string;

  @IsOptional()
  @IsNumber()
  temperature?: number;

  @IsOptional()
  @IsDateString()
  reporttime?: string;
}
