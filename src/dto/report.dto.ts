import { IsArray, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class GetColumnDataDto {
  @IsArray()
  @IsString({ each: true })
  @Type(() => String)
  columnNames: string[];
}
