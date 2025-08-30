import { Controller, Get, Param, Post, Query } from '@nestjs/common';
import { OtherDataService } from '../services/otherdata.service';
import { OtherData } from '../entities/otherdata.entity';
import { ApiOperation, ApiParam, ApiTags, ApiQuery } from '@nestjs/swagger';

@ApiTags('OtherData')
@Controller('otherdata')
export class OtherDataController {
  constructor(private readonly otherDataService: OtherDataService) {}

  @Get('parse')
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to save parsed reports to database (default: true)',
  })
  @ApiOperation({ summary: 'Parse and save SIGMET/AIRMET reports' })
  async parseAndSaveAllReports(@Query('saveToDb') saveToDb: string): Promise<any> {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const result = await this.otherDataService.parseAndSaveAllReports(shouldSave);
    return {
      data: result,
      savedToDb: shouldSave,
      count: result.length
    };
  }

  @Get('latest/:type')
  @ApiOperation({ summary: 'Get latest report of a type' })
  @ApiParam({ name: 'type', example: 'sigmet' })
  async getLatestReport(
    @Param('type') type: string,
  ): Promise<OtherData | null> {
    return await this.otherDataService.getLatestReport(type);
  }
}
