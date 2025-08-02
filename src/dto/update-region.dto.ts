import { OmitType } from '@nestjs/mapped-types';
import { CreateRegionDto } from './create-region.dto';

export class UpdateRegionDto extends OmitType(CreateRegionDto, [
  'region_id',
] as const) {}
