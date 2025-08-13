import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Rafor } from '../entities/rafor.entity';
import { RaforService } from '../services/rafor.service';
import { RaforController } from '../controllers/rafor.controller';
import { ReportLogModule } from './report-log.module';
import { ValidationWindowModule } from './validation-window.module';

@Module({
  imports: [TypeOrmModule.forFeature([Rafor]), ReportLogModule, ValidationWindowModule],
  providers: [RaforService],
  controllers: [RaforController],
  exports: [RaforService],
})
export class RaforModule {}
