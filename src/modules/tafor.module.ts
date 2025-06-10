import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tafor } from '../entities/tafor.entity';
import { TaforService } from '../services/tafor.service';
import { TaforController } from '../controllers/tafor.controller';

@Module({
    imports: [TypeOrmModule.forFeature([Tafor])],
    providers: [TaforService],
    controllers: [TaforController],
    exports: [TaforService],
})
export class TaforModule {} 