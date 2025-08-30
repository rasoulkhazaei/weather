import { Controller, Get, Param, Post, Query } from '@nestjs/common';
import { WarningService } from '../services/warning.service';
import { Warning } from '../entities/warning.entity';
import { ApiOperation, ApiParam, ApiTags, ApiQuery } from '@nestjs/swagger';

@ApiTags('Warning')
@Controller('warning')
export class WarningController {
  constructor(private readonly warningService: WarningService) {}

  @Get('parse')
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to save parsed warnings to database (default: true)',
  })
  @ApiOperation({ summary: 'Parse and save warnings' })
  async parseAndSaveAllWarnings(@Query('saveToDb') saveToDb: string): Promise<any> {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const result = await this.warningService.parseAndSaveAllWarnings(shouldSave);
    return {
      data: result,
      savedToDb: shouldSave,
      count: result.length
    };
  }

  @Get('station/:stationId')
  @ApiOperation({ summary: 'Get latest warning by station' })
  @ApiParam({ name: 'stationId', example: 'OIII' })
  async getLatestWarningForStation(
    @Param('stationId') stationId: string,
  ): Promise<Warning | null> {
    return await this.warningService.getLatestWarning(stationId);
  }
}
