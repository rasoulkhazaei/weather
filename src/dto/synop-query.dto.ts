// synop-query.dto.ts
import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
  Min,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum FilterMode {
  AND = 'AND',
  OR = 'OR',
}

export class FilterConditionDto {
  @IsOptional()
  eq?: string | number | boolean | null;

  @IsOptional()
  @IsNumber()
  gte?: number;

  @IsOptional()
  @IsNumber()
  lte?: number;

  @IsOptional()
  @IsString()
  like?: string;

  @IsOptional()
  @IsNumber()
  gt?: number;

  @IsOptional()
  @IsNumber()
  lt?: number;

  @IsOptional()
  @IsString()
  neq?: string | number | boolean | null;
}

export class DateRangeDto {
  @IsOptional()
  @IsString()
  from?: string;

  @IsOptional()
  @IsString()
  to?: string;
}

export class SynopQueryDto {
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  station_ids?: number[];

  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  columns: string[];

  @IsOptional()
  @ValidateNested()
  @Type(() => DateRangeDto)
  date_range?: DateRangeDto;

  @IsOptional()
  @IsObject()
  filters?: Record<string, FilterConditionDto>;

  @IsOptional()
  @IsEnum(FilterMode)
  filterMode?: FilterMode = FilterMode.AND; // default: AND

  @IsOptional()
  @IsInt()
  @Min(1)
  limit?: number;
}
