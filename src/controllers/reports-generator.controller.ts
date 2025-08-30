import { Controller, Post, Get, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiBody, ApiResponse } from '@nestjs/swagger';
import { ReportsGeneratorService } from '../services/reports-generator.service';

@ApiTags('Reports Generator')
@Controller('reports')
export class ReportsGeneratorController {
  constructor(private readonly reportsGeneratorService: ReportsGeneratorService) {}

  @Post('generate-examples')
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to save generated reports to database (default: true)',
  })
  @ApiOperation({
    summary: 'Generate example report files',
    description: 'Run the Python script to generate sample report files for testing',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        base: {
          type: 'string',
          description: 'Base directory for generated files (defaults to <repo_root>/havabin)',
          example: '/path/to/havabin',
        },
        stations: {
          type: 'string',
          description: 'Comma-separated station IDs for samples',
          example: 'OIII,OISL,OIIP',
        },
        region: {
          type: 'string',
          description: 'Region code for RAFOR reports',
          example: 'R1',
        },
        warnMinutes: {
          type: 'number',
          description: 'WARNING VALID window minutes',
          example: 30,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Example reports generated successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        message: { type: 'string' },
        output: { type: 'string' },
        files: { type: 'array', items: { type: 'string' } },
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Failed to generate example reports',
  })
  async generateExampleReports(
    @Body() options: {
      base?: string;
      stations?: string;
      region?: string;
      warnMinutes?: number;
    } = {},
    @Query('saveToDb') saveToDb: string
  ) {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const result = await this.reportsGeneratorService.generateExampleReports(options, shouldSave);
    return {
      ...result,
      savedToDb: shouldSave
    };
  }

  @Get('generate-examples/check')
  @ApiOperation({
    summary: 'Check Python availability and script info',
    description: 'Verify if Python is available and get information about the generation script',
  })
  @ApiResponse({
    status: 200,
    description: 'Python availability and script information',
    schema: {
      type: 'object',
      properties: {
        scriptPath: { type: 'string' },
        help: { type: 'string', nullable: true },
        available: { type: 'boolean' },
        error: { type: 'string', nullable: true },
      },
    },
  })
  async checkPythonAvailability() {
    const available = await this.reportsGeneratorService.checkPythonAvailability();
    const scriptInfo = await this.reportsGeneratorService.getScriptInfo();
    
    return {
      pythonAvailable: available,
      ...scriptInfo,
    };
  }
}
