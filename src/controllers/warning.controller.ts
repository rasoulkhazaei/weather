import { Controller, Get, Param, Post } from '@nestjs/common';
import { WarningService } from '../services/warning.service';
import { Warning } from '../entities/warning.entity';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';

@ApiTags('Warning')
@Controller('warning')
export class WarningController {
  constructor(private readonly warningService: WarningService) {}

  @Post('parse')
  @ApiOperation({ summary: 'Parse and save warnings' })
  async parseAndSaveAllWarnings(): Promise<Warning[]> {
    return await this.warningService.parseAndSaveAllWarnings();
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
