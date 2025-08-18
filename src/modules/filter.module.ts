import { Module } from '@nestjs/common';
import { FilterService } from '../common/services/filter.service';

@Module({
  providers: [FilterService],
  exports: [FilterService],
})
export class FilterModule {}



