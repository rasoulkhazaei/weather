import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tafor } from '../entities/tafor.entity';
import { TaforService } from '../services/tafor.service';
import { TaforController } from '../controllers/tafor.controller';
import { Report } from '../entities/report.entity';
import { PeriodReport } from '../entities/period-report.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Tafor, Report, PeriodReport])],
    providers: [TaforService],
    controllers: [TaforController],
    exports: [TaforService],
})
export class TaforModule {} 