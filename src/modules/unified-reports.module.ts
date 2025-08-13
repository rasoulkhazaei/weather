import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UnifiedReportsController } from '../controllers/unified-reports.controller';
import { UnifiedReportsService } from '../services/unified-reports.service';
import { Metar } from '../entities/metar.entity';
import { Tafor } from '../entities/tafor.entity';
import { Synop } from '../entities/synop.entity';
import { SynopLog } from '../entities/synop.log.entity';
import { Rafor } from '../entities/rafor.entity';
import { Warning } from '../entities/warning.entity';
import { OtherData } from '../entities/otherdata.entity';
import { Pendag } from '../entities/pendag.entity';
import { Region } from '../entities/region.entity';
import { Station } from '../entities/station.entity';
import { Boltan } from '../entities/boltan.entity';
import { FashaBoltan } from '../entities/fasha-boltan.entity';
import { Boltan5D } from '../entities/boltan-5d.entity';
import { MetarModule } from './metar.module';
import { SynopModule } from './synop.module';
import { BoltanModule } from './boltan.module';
import { FashaBoltanModule } from './fasha-boltan.module';
import { ReportLogModule } from './report-log.module';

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
      Region,
      Station,
      Boltan,
      FashaBoltan,
      Boltan5D,
    ]),
    MetarModule,
    SynopModule,
    BoltanModule,
    FashaBoltanModule,
    ReportLogModule,
  ],
  controllers: [UnifiedReportsController],
  providers: [UnifiedReportsService],
})
export class UnifiedReportsModule {}
