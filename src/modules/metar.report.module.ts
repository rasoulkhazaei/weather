import { Module } from '@nestjs/common';
import { MetarReportService } from '../services/metar.report.service';
import { MetarReportController } from '../controllers/metar.report.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Metar } from '../entities/metar.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Metar])],
  controllers: [MetarReportController],
  providers: [MetarReportService],
})
export class MetarReportModule {}
