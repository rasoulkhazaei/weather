import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Module
import { FileReaderModule } from './file-reader.module';

// Entities
import { Synop } from 'src/entities/synop.entity';
import { Synop2 } from 'src/entities/synop2.entity';
import { SynopLog } from 'src/entities/synop.log.entity';
import { SynopLog2 } from 'src/entities/synop.log2.entity';
import { Station } from 'src/entities/station.entity';
import { Metar } from 'src/entities/metar.entity';
import { MetarLog } from 'src/entities/metar-log.entity';
import { PressureTendency } from 'src/entities/pressure-tendency.entity';

// Service
import { SynopService } from '../services/synop.service';
import { Synop2Service } from 'src/services/synop2.service';
import { SynopQueryService } from 'src/services/synop-query.service';
import { SynopQuery2Service } from 'src/services/synop.query2.service';
import { StationService } from '../services/station.service';

// Controller
import { SynopController } from '../controllers/synop.controller';
import { Synop2Controller } from 'src/controllers/synop2.controller';
import { FileReader2Module } from './file-reader2.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Synop,
      SynopLog,
      Synop2,
      SynopLog2,
      Station,
      Metar,
      MetarLog,
      PressureTendency,
    ]),
    forwardRef(() => FileReaderModule),
    forwardRef(() => FileReader2Module),
  ],
  controllers: [SynopController, Synop2Controller],
  providers: [
    SynopService,
    SynopQueryService,
    Synop2Service,
    SynopQuery2Service,
    StationService,
  ],
  exports: [SynopService, SynopQueryService, Synop2Service, SynopQuery2Service],
})
export class SynopModule {}
