import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Warning } from '../entities/warning.entity';
import { WarningService } from '../services/warning.service';
import { WarningController } from '../controllers/warning.controller';
import { ReportLogModule } from './report-log.module';
import { ValidationWindowModule } from './validation-window.module';

@Module({
  imports: [TypeOrmModule.forFeature([Warning]), ReportLogModule, ValidationWindowModule],
  providers: [WarningService],
  controllers: [WarningController],
  exports: [WarningService],
})
export class WarningModule {}
