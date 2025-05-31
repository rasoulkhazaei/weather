import { OmitType } from '@nestjs/mapped-types';
import { CreateRegionDto } from './create-region.dto';

export class UpdateRegionDto extends OmitType(CreateRegionDto, [
  'region_id',
] as const) {}

// OmitType yek function utility ast ke yek class jadid-
// ro bar asase class DTO moshakhas mikone va field haye moshakhas shode ro-
// az un hazf mikone va class jadid ro bar migardoone.
