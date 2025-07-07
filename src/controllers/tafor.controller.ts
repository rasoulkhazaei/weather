import { TaforService } from '../services/tafor.service';
import { Tafor } from '../entities/tafor.entity';
import { Controller, Get, Param, Post } from '@nestjs/common';

@Controller('tafor')
export class TaforController {
    constructor(private readonly taforService: TaforService) {}

    @Post('parse')
    async parseTafors(): Promise<Tafor[]> {
        return this.taforService.parseAndSaveAllTafors();
    }

    @Get('latest/:stationId')
    async getLatestTaforForStation(@Param('stationId') stationId: string): Promise<Tafor | null> {
        return await this.taforService.getLatestTaforForStation(stationId);
    }
} 