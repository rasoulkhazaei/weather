import { Controller, Get, Param, Post } from '@nestjs/common';
import { WarningService } from '../services/warning.service';
import { Warning } from '../entities/warning.entity';

@Controller('warning')
export class WarningController {
    constructor(private readonly warningService: WarningService) {}

    @Post('parse')
    async parseAndSaveAllWarnings(): Promise<Warning[]> {
        return await this.warningService.parseAndSaveAllWarnings();
    }

    @Get('station/:stationId')
    async getLatestWarningForStation(@Param('stationId') stationId: string): Promise<Warning | null> {
        return await this.warningService.getLatestWarning(stationId);
    }
} 