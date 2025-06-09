import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Metar } from '../entities/metar.entity';
import { MetarService } from '../services/metar.service';
import { MetarController } from '../controllers/metar.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Metar])],
  providers: [MetarService],
  controllers: [MetarController],
  exports: [MetarService]
})
export class MetarModule {}