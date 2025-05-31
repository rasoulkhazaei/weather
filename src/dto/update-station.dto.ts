import { OmitType } from '@nestjs/mapped-types';
import { CreateStationDto } from './create-station.dto';

export class UpdateStationDto extends OmitType(CreateStationDto, [
  'stationid',
  'stationno',
] as const) {}
