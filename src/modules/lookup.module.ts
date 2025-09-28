import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LookupController } from '../controllers/lookup.controller';
import { LookupService } from '../services/lookup.service';
import { Metar } from '../entities/metar.entity';
import { Tafor } from '../entities/tafor.entity';
import { Synop } from '../entities/synop.entity';
import { SynopLog } from '../entities/synop.log.entity';
import { Rafor } from '../entities/rafor.entity';
import { Warning } from '../entities/warning.entity';
import { OtherData } from '../entities/otherdata.entity';
import { Pendag } from '../entities/pendag.entity';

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
    ]),
  ],
  controllers: [LookupController],
  providers: [LookupService],
})
export class LookupModule {}

