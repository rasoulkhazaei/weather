import { RaforService } from '../services/rafor.service';
import { Rafor } from '../entities/rafor.entity';
import { Controller, Get, Param } from '@nestjs/common';

@Controller('rafor')
export class RaforController {
    constructor(private readonly raforService: RaforService) {}

    @Get('parse')
    async parseAndSaveAllRafors(): Promise<Rafor[]> {
        return await this.raforService.parseAndSaveAllRafors();
    }

    @Get('latest/:regionId')
    async getLatestRaforForRegion(@Param('regionId') regionId: string): Promise<Rafor | null> {
        return await this.raforService.getLatestRaforForRegion(regionId);
    }
} 