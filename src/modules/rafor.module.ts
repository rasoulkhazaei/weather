import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Rafor } from '../entities/rafor.entity';
import { RaforService } from '../services/rafor.service';
import { RaforController } from '../controllers/rafor.controller';
import { Report } from '../entities/report.entity';
import { PeriodReport } from '../entities/period-report.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Rafor, Report, PeriodReport])],
    providers: [RaforService],
    controllers: [RaforController],
    exports: [RaforService],
})
export class RaforModule {} 