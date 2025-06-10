import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Warning } from '../entities/warning.entity';
import { WarningService } from '../services/warning.service';
import { WarningController } from '../controllers/warning.controller';

@Module({
    imports: [TypeOrmModule.forFeature([Warning])],
    providers: [WarningService],
    controllers: [WarningController],
    exports: [WarningService],
})
export class WarningModule {} 