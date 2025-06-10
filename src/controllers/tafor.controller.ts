import { TaforService } from '../services/tafor.service';
import { Tafor } from '../entities/tafor.entity';
import { Controller, Get, Param } from '@nestjs/common';

@Controller('tafor')
export class TaforController {
    constructor(private readonly taforService: TaforService) {}

    @Get('parse')
    async parseAndSaveAllTafors(): Promise<Tafor[]> {
        return await this.taforService.parseAndSaveAllTafors();
    }

    @Get('latest/:stationId')
    async getLatestTaforForStation(@Param('stationId') stationId: string): Promise<Tafor | null> {
        return await this.taforService.getLatestTaforForStation(stationId);
    }
} 