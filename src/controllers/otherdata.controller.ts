import { Controller, Get, Param, Post } from '@nestjs/common';
import { OtherDataService } from '../services/otherdata.service';
import { OtherData } from '../entities/otherdata.entity';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';

@ApiTags('OtherData')
@Controller('otherdata')
export class OtherDataController {
  constructor(private readonly otherDataService: OtherDataService) {}

  @Post('parse')
  @ApiOperation({ summary: 'Parse and save SIGMET/AIRMET reports' })
  async parseAndSaveAllReports(): Promise<OtherData[]> {
    return await this.otherDataService.parseAndSaveAllReports();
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
