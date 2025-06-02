import { Module } from '@nestjs/common';
import { ReportService } from '../services/report.service';
import { ReportController } from '../controllers/report.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Metar } from '../entities/metar.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Metar])],
  controllers: [ReportController],
  providers: [ReportService],
})
export class ReportModule {}
