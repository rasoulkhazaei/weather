import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportsLookupService } from '../services/reports-lookup.service';
import { ReportsLookupController } from '../controllers/reports-lookup.controller';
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
  ],
  controllers: [ReportsLookupController],
  providers: [ReportsLookupService],
  exports: [ReportsLookupService],
})
export class ReportsLookupModule {}
