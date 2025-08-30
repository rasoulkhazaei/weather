import { TaforService } from '../services/tafor.service';
import { Tafor } from '../entities/tafor.entity';
import { Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags, ApiQuery } from '@nestjs/swagger';

@ApiTags('TAFOR')
@Controller('tafor')
export class TaforController {
  constructor(private readonly taforService: TaforService) {}

  @Get('parse')
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to save parsed TAFORs to database (default: true)',
  })
  @ApiOperation({ summary: 'Parse and save TAFOR reports' })
  async parseTafors(@Query('saveToDb') saveToDb: string): Promise<any> {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const result = await this.taforService.parseAndSaveAllTafors(shouldSave);
    return {
      data: result,
      savedToDb: shouldSave,
      count: result.length
    };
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
