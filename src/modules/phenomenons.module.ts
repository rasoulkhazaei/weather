import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PhenomenonsService } from '../services/phenomenons.service';
import { PhenomenonsController } from '../controllers/phenomenons.controller';
import { Phenomenons } from '../entities/phenomenons.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Phenomenons])],
  controllers: [PhenomenonsController],
  providers: [PhenomenonsService],
})
export class PhenomenonsModule {}
