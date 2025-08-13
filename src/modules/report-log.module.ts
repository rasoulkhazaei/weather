import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportLog } from '../entities/report-log.entity';
import { ReportLogService } from '../common/services/report-log.service';

@Module({
  imports: [TypeOrmModule.forFeature([ReportLog])],
  providers: [ReportLogService],
  exports: [ReportLogService],
})
export class ReportLogModule {}



