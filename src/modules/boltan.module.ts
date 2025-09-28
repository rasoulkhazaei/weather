import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BoltanController } from '../controllers/boltan.controller';
import { BoltanService } from '../services/boltan.service';
import { Boltan } from '../entities/boltan.entity';
import { BoltanBackup } from '../entities/boltan-backup.entity';
import { Region } from '../entities/region.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Boltan, BoltanBackup, Region])],
  controllers: [BoltanController],
  providers: [BoltanService],
  exports: [BoltanService],
})
export class BoltanModule {}
