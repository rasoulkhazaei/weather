import { Module, forwardRef } from '@nestjs/common';
import { SynopService } from '../services/synop.service';
import { SynopController } from '../controllers/synop.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Synop } from 'src/entities/synop.entity';
import { Station } from 'src/entities/station.entity';
import { FileReaderModule } from './file-reader.module';
import { StationService } from '../services/station.service';
import { SynopLog } from 'src/entities/synop.log.entity';
import { MetarFromSynop } from 'src/entities/metar.from.synop.entity';
import { SynopQueryService } from 'src/services/synop-query.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Synop]),
    TypeOrmModule.forFeature([SynopLog]),
    TypeOrmModule.forFeature([Station]),
    TypeOrmModule.forFeature([MetarFromSynop]),
    forwardRef(() => FileReaderModule),
  ],
  controllers: [SynopController],
  providers: [SynopService, SynopQueryService, StationService],
  exports: [SynopService, SynopQueryService],
})
export class SynopModule {}
