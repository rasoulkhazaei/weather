import { Module } from '@nestjs/common';
import { MetarReportService } from '../services/metar.report.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Metar } from '../entities/metar.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Metar])],
  providers: [MetarReportService],
})
export class MetarReportModule {}
