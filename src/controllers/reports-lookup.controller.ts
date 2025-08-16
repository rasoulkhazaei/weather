import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { ReportsLookupService } from '../services/reports-lookup.service';

@ApiTags('Reports Lookup')
@Controller('reports')
export class ReportsLookupController {
  constructor(private readonly reportsLookupService: ReportsLookupService) {}

  @Get()
  @ApiOperation({
    summary: 'Lookup multiple report types in one call',
    description: 'Frontend-friendly endpoint to query multiple report types with filtering options',
  })
  @ApiQuery({
    name: 'types',
    required: false,
    description: 'Comma-separated list of report types to include',
    example: 'metar,tafor,synop,rafor,warning,otherdata,pendag,boltan,fasha_boltan,boltan_5d',
  })
  @ApiQuery({
    name: 'stationId',
    required: false,
    description: 'Filter by station ID',
    example: 'OIII',
  })
  @ApiQuery({
    name: 'regionId',
    required: false,
    description: 'Filter by region ID',
    example: 'R1',
  })
  @ApiQuery({
    name: 'start',
    required: false,
    description: 'Start date for time range filter (ISO string)',
    example: '2025-08-01T00:00:00.000Z',
  })
  @ApiQuery({
    name: 'end',
    required: false,
    description: 'End date for time range filter (ISO string)',
    example: '2025-08-31T23:59:59.999Z',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Maximum number of records per report type',
    example: 100,
  })
  @ApiQuery({
    name: 'historicSynop',
    required: false,
    description: 'Use synop_log table instead of synop table for historical data',
    example: false,
  })
  @ApiResponse({
    status: 200,
    description: 'Returns an object with arrays of reports for each requested type',
    schema: {
      type: 'object',
      additionalProperties: {
        type: 'array',
        items: { type: 'object' },
      },
    },
  })
  async lookupAll(
    @Query('types') types?: string,
    @Query('stationId') stationId?: string,
    @Query('regionId') regionId?: string,
    @Query('start') start?: string,
    @Query('end') end?: string,
    @Query('limit') limit?: number,
    @Query('historicSynop') historicSynop?: boolean,
  ) {
    return this.reportsLookupService.lookupAll({
      types,
      stationId,
      regionId,
      start,
      end,
      limit,
      historicSynop,
    });
  }
}
