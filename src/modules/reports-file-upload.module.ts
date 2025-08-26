import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportsFileUploadService } from '../services/reports-file-upload.service';
import { ReportsFileUploadController } from '../controllers/reports-file-upload.controller';
import { Metar } from '../entities/metar.entity';
import { Tafor } from '../entities/tafor.entity';
import { Synop } from '../entities/synop.entity';
import { SynopLog } from '../entities/synop.log.entity';
import { Rafor } from '../entities/rafor.entity';
import { Warning } from '../entities/warning.entity';
import { OtherData } from '../entities/otherdata.entity';
import { Pendag } from '../entities/pendag.entity';
import { Station } from '../entities/station.entity';
import { MetarLog } from '../entities/metar-log.entity';
import { MetarService } from '../services/metar.service';
import { SynopService } from '../services/synop.service';
import { FileReaderService } from '../services/file-reader.service';
import { StationService } from '../services/station.service';
import { ReportLogModule } from './report-log.module';
import { ValidationWindowModule } from './validation-window.module';
import { FilterModule } from './filter.module';
import { PressureTendency } from 'src/entities/pressure-tendency.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Metar,
      Tafor,
      Synop,
      SynopLog,
      Rafor,
      Warning,
      OtherData,
      Pendag,
      Station,
      MetarLog,
      PressureTendency,
    ]),
    ReportLogModule,
    ValidationWindowModule,
    FilterModule,
  ],
  controllers: [ReportsFileUploadController],
  providers: [
    ReportsFileUploadService,
    MetarService,
    SynopService,
    FileReaderService,
    StationService,
  ],
  exports: [ReportsFileUploadService],
})
export class ReportsFileUploadModule {}
