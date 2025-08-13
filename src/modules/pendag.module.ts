import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Pendag } from '../entities/pendag.entity';
import { Station } from '../entities/station.entity';
import { PendagService } from '../services/pendag.service';
import { PendagController } from '../controllers/pendag.controller';
import { ReportLogModule } from './report-log.module';
import { ValidationWindowModule } from './validation-window.module';

@Module({
  imports: [TypeOrmModule.forFeature([Pendag, Station]), ReportLogModule, ValidationWindowModule],
  controllers: [PendagController],
  providers: [PendagService],
  exports: [PendagService],
})
export class PendagModule {}
