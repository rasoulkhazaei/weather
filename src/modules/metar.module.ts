import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Metar } from '../entities/metar.entity';
import { MetarService } from '../services/metar.service';
import { MetarController } from '../controllers/metar.controller';
import { Station } from '../entities/station.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Metar, Station])],
  providers: [MetarService],
  controllers: [MetarController],
  exports: [MetarService],
})
export class MetarModule {}
