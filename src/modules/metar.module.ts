import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Metar } from '../entities/metar.entity';
import { Station } from '../entities/station.entity';
import { MetarService } from '../services/metar.service';
import { ParserService } from '../services/parser.service';
import { MetarController } from '../controllers/metar.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Metar, Station])],
  providers: [MetarService, ParserService],
  controllers: [MetarController],
  exports: [MetarService, ParserService]
})
export class MetarModule {}