import { TaforService } from '../services/tafor.service';
import { Tafor } from '../entities/tafor.entity';
import { Controller, Get, Param, Post } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';

@ApiTags('TAFOR')
@Controller('tafor')
export class TaforController {
  constructor(private readonly taforService: TaforService) {}

  @Post('parse')
  @ApiOperation({ summary: 'Parse and save TAFOR reports' })
  async parseTafors(): Promise<Tafor[]> {
    return this.taforService.parseAndSaveAllTafors();
  }

  @Get('latest/:stationId')
  @ApiOperation({ summary: 'Get latest TAFOR by station' })
  @ApiParam({ name: 'stationId', example: 'OIII' })
  async getLatestTaforForStation(
    @Param('stationId') stationId: string,
  ): Promise<Tafor | null> {
    return await this.taforService.getLatestTaforForStation(stationId);
  }
}
