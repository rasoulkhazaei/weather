import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OtherData } from '../entities/otherdata.entity';
import { OtherDataService } from '../services/otherdata.service';
import { OtherDataController } from '../controllers/otherdata.controller';
import { Report } from '../entities/report.entity';
import { PeriodReport } from '../entities/period-report.entity';

@Module({
    imports: [TypeOrmModule.forFeature([OtherData, Report, PeriodReport])],
    providers: [OtherDataService],
    controllers: [OtherDataController],
    exports: [OtherDataService],
})
export class OtherDataModule {} 