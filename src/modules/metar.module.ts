import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Metar } from '../entities/metar.entity';
import { MetarLog } from '../entities/metar-log.entity';
import { MetarService } from '../services/metar.service';
import { MetarController } from '../controllers/metar.controller';
import { Station } from '../entities/station.entity';
import { MetarReportService } from 'src/services/metar.report.service';
import { ReportLogModule } from './report-log.module';
import { ValidationWindowModule } from './validation-window.module';
import { FilterModule } from './filter.module';

@Module({
  imports: [TypeOrmModule.forFeature([Metar, MetarLog, Station]), ReportLogModule, ValidationWindowModule, FilterModule],
  providers: [MetarService, MetarReportService],
  controllers: [MetarController],
  exports: [MetarService],
})
export class MetarModule {}
