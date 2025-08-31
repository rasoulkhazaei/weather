import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OtherData } from '../entities/otherdata.entity';
import { Station } from '../entities/station.entity';
import { OtherDataService } from '../services/otherdata.service';
import { OtherDataController } from '../controllers/otherdata.controller';
import { ReportLogModule } from './report-log.module';
import { ValidationWindowModule } from './validation-window.module';

@Module({
  imports: [TypeOrmModule.forFeature([OtherData, Station]), ReportLogModule, ValidationWindowModule],
  providers: [OtherDataService],
  controllers: [OtherDataController],
  exports: [OtherDataService],
})
export class OtherDataModule {}
