import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Rafor } from '../entities/rafor.entity';
import { RaforService } from '../services/rafor.service';
import { RaforController } from '../controllers/rafor.controller';

@Module({
    imports: [TypeOrmModule.forFeature([Rafor])],
    providers: [RaforService],
    controllers: [RaforController],
    exports: [RaforService],
})
export class RaforModule {} 