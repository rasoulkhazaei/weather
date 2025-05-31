import { Module } from '@nestjs/common';
import { ReportService } from '../services/report.service';
import { ReportController } from '../controllers/report.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Report } from '../entities/report.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Report])],
  controllers: [ReportController],
  providers: [ReportService],
})
export class ReportModule {}
