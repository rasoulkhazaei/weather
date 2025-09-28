import { Module } from '@nestjs/common';
import { ReportsGeneratorService } from '../services/reports-generator.service';
import { ReportsGeneratorController } from '../controllers/reports-generator.controller';

@Module({
  controllers: [ReportsGeneratorController],
  providers: [ReportsGeneratorService],
  exports: [ReportsGeneratorService],
})
export class ReportsGeneratorModule {}
