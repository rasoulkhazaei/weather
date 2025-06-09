import { Module } from '@nestjs/common';
import { DataGeneratorService } from './data-generator.service';

@Module({
  providers: [DataGeneratorService],
})
export class DataGeneratorModule {}
