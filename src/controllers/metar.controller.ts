// metar.controller.ts
import { Controller, Get, Post, Res, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiResponse, ApiBody, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { MetarService } from '../services/metar.service';
import { MetarReportService } from 'src/services/metar.report.service';
import { MetarDto } from '../dto/metar.dto';
import { GetColumnDataDto } from 'src/dto/report.dto';
import { Response } from 'express';
import { FilterService, FilterCondition } from '../common/services/filter.service';

@ApiTags('METAR')
@Controller('metar')
export class MetarController {
  constructor(
    private readonly metarService: MetarService,
    private readonly metarReportService: MetarReportService,
    private readonly filterService: FilterService,
  ) {}

  // Read all Columns names
  @Get('columns-name')
  getColumns() {
    return this.metarReportService.getAllColumnsList();
  }

  // Get Latest Data for Metar table
  @Get('report')
  findAll() {
    return this.metarReportService.findAll();
  }

  @Get('parser')
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to save parsed METARs to database (default: true)',
  })
  @ApiResponse({
    status: 200,
    description: 'Parse METAR data',
    type: [MetarDto],
  })
  async parseMetars(
    @Query('saveToDb') saveToDb: string,
    @Res() res: Response
  ) {
    try {
      const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
      const result = await this.metarService.parseAndSaveAllMetars(shouldSave);
      return res.status(200).json({
        success: true,
        data: result,
        savedToDb: shouldSave
      });
    } catch (error) {
      return res
        .status(500)
        .json({
          success: false,
          message: 'Failed to parse METARs.',
          error: error.message
        });
    }
  }

  // Get METAR log entries, optionally filtered by station and time window
  @Get('log')
  @ApiResponse({
    status: 200,
    description: 'METAR log entries',
    type: [MetarDto],
  })
  getMetarLog(
    @Query('stationId') stationId?: string,
    @Query('start') start?: string,
    @Query('end') end?: string,
  ) {
    return this.metarService.getMetarLog({
      stationId,
      start: start ? new Date(start) : undefined,
      end: end ? new Date(end) : undefined,
    });
  }

  // Read all data for inputed station
  @Get(':stationId')
  findOne(@Param('stationId') stationId: string) {
    return this.metarReportService.findByStationId(stationId);
  }

  // Read all data from inputed column(s)
  @Post('columns-data')
  getColumnDataByName(@Body() body: GetColumnDataDto) {
    return this.metarReportService.getColumnDataByName(body.columnNames);
  }

  // Get column information and available data types
  @Get('columns/info')
  @ApiOperation({
    summary: 'Get column information and available data types',
    description: 'Returns metadata about all columns including their types and available filter data types'
  })
  @ApiResponse({
    status: 200,
    description: 'Column information retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        columns: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string', description: 'Column name' },
              type: { type: 'string', description: 'Database column type' },
              filterDataType: { type: 'string', description: 'Recommended filter data type' },
              availableTypes: { 
                type: 'array', 
                items: { type: 'string' },
                description: 'Available data types for filtering'
              }
            }
          }
        }
      }
    }
  })
  getColumnInfo() {
    try {
      const repo: any = (this.metarService as any).metarRepository;
      const columns = repo.metadata.columns.map(col => ({
        name: col.propertyName,
        type: col.type,
        filterDataType: this.filterService.getColumnType(col),
        availableTypes: this.filterService.getColumnDataTypes(repo, col.propertyName)
      }));
      
      return { columns };
    } catch (error) {
      throw new Error(`Failed to get column info: ${error.message}`);
    }
  }

  // Generic filter endpoint for latest METAR table
  @Post('filter')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        conditions: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              column: {
                type: 'string',
                description: 'Column name to filter on',
                example: 'temperature',
              },
              op: {
                type: 'string',
                description: 'Filter operator',
                enum: ['eq', 'ne', 'gt', 'gte', 'lt', 'lte', 'in', 'between', 'like', 'ilike', 'isNull', 'isNotNull', 'regex', 'iregex'],
                example: 'gt',
              },
              value: {
                description: 'Value to compare against (for single value operators)',
                example: 10,
              },
              values: {
                type: 'array',
                description: 'Array of values (for "in" operator)',
                example: ['OIII', 'OISL'],
              },
              from: {
                description: 'Start value (for "between" operator)',
                example: 0,
              },
              to: {
                description: 'End value (for "between" operator)',
                example: 100,
              },
              dataType: {
                type: 'string',
                description: 'Data type for value conversion (string, number, boolean, date, json, array, auto)',
                enum: ['string', 'number', 'boolean', 'date', 'json', 'array', 'auto'],
                example: 'number',
                default: 'auto'
              },
              caseSensitive: {
                type: 'boolean',
                description: 'Whether string operations should be case sensitive (for like/ilike operators)',
                example: false,
                default: false
              },
            },
            required: ['column', 'op'],
          },
          example: [
            {
              column: 'temperature',
              op: 'gt',
              value: 10,
              dataType: 'number',
            },
            {
              column: 'stationId',
              op: 'in',
              values: ['OIII', 'OISL'],
              dataType: 'string',
            },
            {
              column: 'reportTime',
              op: 'between',
              from: '2025-08-17T00:00:00Z',
              to: '2025-08-18T23:59:59Z',
              dataType: 'date',
            },
          ],
        },
        updates: {
          type: 'object',
          description: 'Fields to update on matching records',
          example: {
            temperature: 25,
            isCAVOK: true,
            phenomenons: ['TS', 'RA']
          },
          additionalProperties: true
        },
        action: {
          type: 'string',
          enum: ['filter', 'update', 'filter-and-update'],
          description: 'Action to perform: filter only, update only, or both',
          default: 'filter',
          example: 'filter-and-update'
        }
      },
      required: ['conditions'],
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Filtered METAR reports and/or update results',
    schema: {
      type: 'object',
      properties: {
        filtered: {
          type: 'array',
          description: 'Records that matched the filter conditions',
          items: { type: 'object' }
        },
        updated: {
          type: 'object',
          properties: {
            count: { type: 'number', description: 'Number of records updated' },
            message: { type: 'string', description: 'Update result message' }
          }
        }
      }
    }
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid filter conditions or update data',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async filterLatestMetar(@Body() body: { 
    conditions: FilterCondition[], 
    updates?: Record<string, any>,
    action?: 'filter' | 'update' | 'filter-and-update'
  }) {
    try {
      if (!body.conditions || !Array.isArray(body.conditions)) {
        throw new Error('Invalid filter conditions');
      }
      
      const action = body.action || 'filter';
      const updates = body.updates || {};
      
      // Build where clause for filtering
      const repo: any = (this.metarService as any).metarRepository;
      const where = this.filterService.buildWhere(repo, body.conditions || []);
      
      let result: any = {};
      
      // Perform update if requested
      if (action === 'update' || action === 'filter-and-update') {
        if (Object.keys(updates).length === 0) {
          throw new Error('Updates object is required when action is update or filter-and-update');
        }
        
        const updateResult = await this.metarService.updateFilteredMetars(where, updates);
        result.updated = updateResult;
      }
      
      // Perform filter if requested
      if (action === 'filter' || action === 'filter-and-update') {
        const rows = await repo.find({ where });
        result.filtered = rows;
      }
      
      return result;
    } catch (error) {
      throw new Error(`Filter/Update failed: ${error.message}`);
    }
  }

  // Generic filter endpoint for METAR log table with optional time window
  @Post('log/filter')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        conditions: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              column: {
                type: 'string',
                description: 'Column name to filter on',
                example: 'temperature',
              },
              op: {
                type: 'string',
                description: 'Filter operator',
                enum: ['eq', 'ne', 'gt', 'gte', 'lt', 'lte', 'in', 'between', 'like', 'ilike', 'isNull', 'isNotNull', 'regex', 'iregex'],
                example: 'gt',
              },
              value: {
                description: 'Value to compare against (for single value operators)',
                example: 10,
              },
              values: {
                type: 'array',
                description: 'Array of values (for "in" operator)',
                example: ['OIII', 'OISL'],
              },
              from: {
                description: 'Start value (for "between" operator)',
                example: 0,
              },
              to: {
                description: 'End value (for "between" operator)',
                example: 100,
              },
              dataType: {
                type: 'string',
                description: 'Data type for value conversion (string, number, boolean, date, json, array, auto)',
                enum: ['string', 'number', 'boolean', 'date', 'json', 'array', 'auto'],
                example: 'number',
                default: 'auto'
              },
              caseSensitive: {
                type: 'boolean',
                description: 'Whether string operations should be case sensitive (for like/ilike operators)',
                example: false,
                default: false
              },
            },
            required: ['column', 'op'],
          },
        },
        start: {
          type: 'string',
          description: 'Start date for time range filter (ISO 8601 format)',
          example: '2025-08-17T00:00:00Z',
        },
        end: {
          type: 'string',
          description: 'End date for time range filter (ISO 8601 format)',
          example: '2025-08-18T23:59:59Z',
        },
        updates: {
          type: 'object',
          description: 'Fields to update on matching records',
          example: {
            temperature: 25,
            isCAVOK: true,
            phenomenons: ['TS', 'RA']
          },
          additionalProperties: true
        },
        action: {
          type: 'string',
          enum: ['filter', 'update', 'filter-and-update'],
          description: 'Action to perform: filter only, update only, or both',
          default: 'filter',
          example: 'filter-and-update'
        }
      },
      required: ['conditions'],
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Filtered METAR log entries and/or update results',
    schema: {
      type: 'object',
      properties: {
        filtered: {
          type: 'array',
          description: 'Records that matched the filter conditions',
          items: { type: 'object' }
        },
        updated: {
          type: 'object',
          properties: {
            count: { type: 'number', description: 'Number of records updated' },
            message: { type: 'string', description: 'Update result message' }
          }
        }
      }
    }
  })
  async filterMetarLog(
    @Body()
    body: {
      conditions: FilterCondition[];
      start?: string;
      end?: string;
      updates?: Record<string, any>;
      action?: 'filter' | 'update' | 'filter-and-update';
    },
  ) {
    try {
      const action = body.action || 'filter';
      const updates = body.updates || {};
      
      const repo: any = (this.metarService as any).metarLogRepository;
      const conds = [...(body.conditions || [])];
      if (body.start || body.end) {
        conds.push({ column: 'reportTime', op: 'between', from: body.start ? new Date(body.start) : new Date(0), to: body.end ? new Date(body.end) : new Date() });
      }
      const where = this.filterService.buildWhere(repo, conds);
      
      let result: any = {};
      
      // Perform update if requested
      if (action === 'update' || action === 'filter-and-update') {
        if (Object.keys(updates).length === 0) {
          throw new Error('Updates object is required when action is update or filter-and-update');
        }
        
        const updateResult = await this.metarService.updateFilteredMetarLogs(where, updates);
        result.updated = updateResult;
      }
      
      // Perform filter if requested
      if (action === 'filter' || action === 'filter-and-update') {
        const rows = await repo.find({ where, order: { reportTime: 'DESC' } });
        result.filtered = rows;
      }
      
      return result;
    } catch (error) {
      throw new Error(`Filter/Update failed: ${error.message}`);
    }
  }

  // Manual cleanup endpoint for testing
  @Post('cleanup')
  @ApiResponse({
    status: 200,
    description: 'Cleanup completed successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        message: { type: 'string' },
      },
    },
  })
  async cleanupOldMetars() {
    const repo: any = (this.metarService as any);
    await repo.archiveOldMetarsForAllStations();
    return { success: true, message: 'Cleanup completed' };
  }
  /*
  @Post('log')
  historyLog(){ 
  retutn this.metarReportService.historyLog()
}
  */
}
