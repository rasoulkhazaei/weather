import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportsUploadService } from '../services/reports-upload.service';
import { ReportsUploadController } from '../controllers/reports-upload.controller';
import { Metar } from '../entities/metar.entity';
import { Tafor } from '../entities/tafor.entity';
import { Synop } from '../entities/synop.entity';
import { SynopLog } from '../entities/synop.log.entity';
import { Rafor } from '../entities/rafor.entity';
import { Warning } from '../entities/warning.entity';
import { OtherData } from '../entities/otherdata.entity';
import { Pendag } from '../entities/pendag.entity';
import { Boltan } from '../entities/boltan.entity';
import { BoltanBackup } from '../entities/boltan-backup.entity';
import { FashaBoltan } from '../entities/fasha-boltan.entity';
import { FashaBoltanBackup } from '../entities/fasha-boltan-backup.entity';
import { Boltan5D } from '../entities/boltan-5d.entity';
import { Station } from '../entities/station.entity';
import { Region } from '../entities/region.entity';
import { MetarLog } from '../entities/metar-log.entity';
import { MetarService } from '../services/metar.service';
import { SynopService } from '../services/synop.service';
import { BoltanService } from '../services/boltan.service';
import { FashaBoltanService } from '../services/fasha-boltan.service';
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
      Boltan,
      BoltanBackup,
      FashaBoltan,
      FashaBoltanBackup,
      Boltan5D,
      Station,
      Region,
      MetarLog,
      PressureTendency,
    ]),
    ReportLogModule,
    ValidationWindowModule,
    FilterModule,
  ],
  controllers: [ReportsUploadController],
  providers: [
    ReportsUploadService,
    MetarService,
    SynopService,
    BoltanService,
    FashaBoltanService,
    FileReaderService,
    StationService,
  ],
  exports: [ReportsUploadService],
})
export class ReportsUploadModule {}
