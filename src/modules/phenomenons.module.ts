import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PhenomenonsService } from '../services/phenomenons.service';
import { PhenomenonsController } from '../controllers/phenomenons.controller';
import { Phenomenon } from '../entities/phenomenon.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Phenomenon])],
  controllers: [PhenomenonsController],
  providers: [PhenomenonsService],
})
export class PhenomenonsModule {}
