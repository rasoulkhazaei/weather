import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tafor } from '../entities/tafor.entity';
import { Station } from '../entities/station.entity';
import { TaforService } from '../services/tafor.service';
import { TaforController } from '../controllers/tafor.controller';
import { ReportLogModule } from './report-log.module';
import { ValidationWindowModule } from './validation-window.module';

@Module({
  imports: [TypeOrmModule.forFeature([Tafor, Station]), ReportLogModule, ValidationWindowModule],
  providers: [TaforService],
  controllers: [TaforController],
  exports: [TaforService],
})
export class TaforModule {}
