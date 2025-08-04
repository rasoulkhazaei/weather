import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Metar } from '../entities/metar.entity';
import { MetarService } from '../services/metar.service';
import { MetarController } from '../controllers/metar.controller';
import { Station } from '../entities/station.entity';
import { MetarReportService } from 'src/services/metar.report.service';
import { Report } from '../entities/report.entity';
import { PeriodReport } from '../entities/period-report.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Metar, Station, Report, PeriodReport])],
  providers: [MetarService, MetarReportService],
  controllers: [MetarController],
  exports: [MetarService],
})
export class MetarModule {}
