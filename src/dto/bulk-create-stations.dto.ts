import { ArrayMinSize, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateStationDto } from './create-station.dto';

export class BulkCreateStationsDto {
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateStationDto)
  items: CreateStationDto[];
}