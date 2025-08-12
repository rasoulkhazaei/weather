import { RaforService } from '../services/rafor.service';
import { Rafor } from '../entities/rafor.entity';
import { Controller, Get, Param, Post } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';

@ApiTags('Rafor')
@Controller('rafor')
export class RaforController {
  constructor(private readonly raforService: RaforService) {}

  @Post('parse')
  @ApiOperation({ summary: 'Parse and save RAFOR reports' })
  async parseRafors(): Promise<Rafor[]> {
    return this.raforService.parseAndSaveAllRafors();
  }

  @Get('latest/:regionId')
  @ApiOperation({ summary: 'Get latest RAFOR by region' })
  @ApiParam({ name: 'regionId', example: '10' })
  async getLatestRaforForRegion(
    @Param('regionId') regionId: string,
  ): Promise<Rafor | null> {
    return await this.raforService.getLatestRaforForRegion(regionId);
  }
}
