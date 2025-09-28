import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportRequest } from '../entities/report-request.entity';
import { ReportRequestService } from '../services/report-request.service';
import { ReportRequestController } from '../controllers/report-request.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ReportRequest])],
  controllers: [ReportRequestController],
  providers: [ReportRequestService],
  exports: [ReportRequestService],
})
export class ReportRequestModule {}
