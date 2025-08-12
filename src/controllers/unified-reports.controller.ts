import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { UnifiedReportsService } from '../services/unified-reports.service';

@ApiTags('Unified Reports')
@Controller('reports')
export class UnifiedReportsController {
  constructor(private readonly unifiedService: UnifiedReportsService) {}

  @Get()
  @ApiOperation({
    summary: 'Lookup multiple report types in one call (frontend-friendly)',
  })
  @ApiQuery({
    name: 'types',
    required: false,
    example: 'metar,tafor,synop,boltan',
  })
  @ApiQuery({ name: 'stationId', required: false, example: 'OIII' })
  @ApiQuery({ name: 'regionId', required: false, example: '10' })
  @ApiQuery({ name: 'start', required: false, example: '2025-08-01T00:00:00Z' })
  @ApiQuery({ name: 'end', required: false, example: '2025-08-10T00:00:00Z' })
  @ApiQuery({ name: 'limit', required: false, example: 100 })
  @ApiQuery({ name: 'historicSynop', required: false, example: false })
  lookup(@Query() q: any) {
    return this.unifiedService.lookupAll(q);
  }

  @Post('upload')
  @ApiOperation({ summary: 'Upload any report type through one endpoint' })
  @ApiBody({
    schema: {
      example: {
        type: 'metar',
        payload: { lines: ['METAR OIII 091200Z ... ='] },
      },
    },
  })
  upload(@Body() body: any) {
    return this.unifiedService.upload(body);
  }
}
