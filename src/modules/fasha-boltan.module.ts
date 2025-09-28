import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FashaBoltanController } from '../controllers/fasha-boltan.controller';
import { FashaBoltanService } from '../services/fasha-boltan.service';
import { FashaBoltan } from '../entities/fasha-boltan.entity';
import { FashaBoltanBackup } from '../entities/fasha-boltan-backup.entity';
import { Region } from '../entities/region.entity';

@Module({
  imports: [TypeOrmModule.forFeature([FashaBoltan, FashaBoltanBackup, Region])],
  controllers: [FashaBoltanController],
  providers: [FashaBoltanService],
  exports: [FashaBoltanService],
})
export class FashaBoltanModule {}
