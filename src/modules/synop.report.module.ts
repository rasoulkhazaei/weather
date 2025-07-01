import { Module } from '@nestjs/common';
import { SynopReportService } from '../services/synop.report.service';
import { SynopReportController } from '../controllers/synop.report.controller';

@Module({
  controllers: [SynopReportController],
  providers: [SynopReportService],
})
export class SynopReportModule {}
