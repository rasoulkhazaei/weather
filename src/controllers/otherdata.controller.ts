import { Controller, Get, Param, Post } from '@nestjs/common';
import { OtherDataService } from '../services/otherdata.service';
import { OtherData } from '../entities/otherdata.entity';

@Controller('otherdata')
export class OtherDataController {
    constructor(private readonly otherDataService: OtherDataService) {}

    @Post('parse')
    async parseAndSaveAllReports(): Promise<OtherData[]> {
        return await this.otherDataService.parseAndSaveAllReports();
    }

    @Get('latest/:type')
    async getLatestReport(@Param('type') type: string): Promise<OtherData | null> {
        return await this.otherDataService.getLatestReport(type);
    }
} 