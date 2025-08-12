import { PartialType } from '@nestjs/mapped-types';
import { CreatePendagDto } from './create-pendag.dto';

export class UpdatePendagDto extends PartialType(CreatePendagDto) {}
