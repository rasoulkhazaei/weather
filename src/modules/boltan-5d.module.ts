import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Boltan5D } from '../entities/boltan-5d.entity';
import { Region } from '../entities/region.entity';
import { Boltan5dService } from '../services/boltan-5d.service';
import { Boltan5dController } from '../controllers/boltan-5d.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Boltan5D, Region])],
  providers: [Boltan5dService],
  controllers: [Boltan5dController],
  exports: [Boltan5dService],
})
export class Boltan5dModule {}
