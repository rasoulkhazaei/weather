import { OmitType } from '@nestjs/mapped-types';
import { CreatePhenomenonDto } from './create-phenomenon.dto';

export class UpdatePhenomenonDto extends OmitType(CreatePhenomenonDto, [
  'phid1',
  'phid2',
] as const) {}
