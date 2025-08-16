import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiResponse } from '@nestjs/swagger';
import { ReportsUploadService } from '../services/reports-upload.service';
import { ReportType } from '../services/reports-lookup.service';

@ApiTags('Reports Upload')
@Controller('reports')
export class ReportsUploadController {
  constructor(private readonly reportsUploadService: ReportsUploadService) {}

  @Post('upload')
  @ApiOperation({
    summary: 'Upload any report type through one endpoint',
    description: 'Upload JSON payloads for various report types with optional persistence control',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['type', 'payload'],
      properties: {
        type: {
          type: 'string',
          enum: ['metar', 'tafor', 'synop', 'boltan', 'fasha_boltan', 'boltan_5d', 'rafor', 'warning', 'otherdata', 'pendag'],
          description: 'Type of report to upload',
          example: 'metar',
        },
        payload: {
          type: 'object',
          description: 'Report data payload (structure depends on type)',
          example: {
            lines: ['METAR OIII 131200Z 14005KT CAVOK 25/10 Q1013 NOSIG'],
          },
        },
        persist: {
          type: 'boolean',
          description: 'Whether to save to database (default: true)',
          example: true,
        },
      },
    },
    examples: {
      metar: {
        summary: 'METAR Upload',
        value: {
          type: 'metar',
          payload: {
            lines: ['METAR OIII 131200Z 14005KT CAVOK 25/10 Q1013 NOSIG'],
          },
          persist: true,
        },
      },
      synop: {
        summary: 'SYNOP Upload',
        value: {
          type: 'synop',
          payload: {
            codes: ['AAXX 13112 40706 46/// /0000 10125 20106 30000 40000 52010 60000 333 10130 20110 70000'],
          },
          persist: true,
        },
      },
      boltan: {
        summary: 'Boltan Upload',
        value: {
          type: 'boltan',
          payload: {
            timestamp: new Date(),
            weather_data: { '1': { temp: 25, humidity: 60 } },
            isActive: true,
          },
          persist: true,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Report uploaded successfully',
    schema: {
      oneOf: [
        { type: 'array', items: { type: 'object' } },
        { type: 'object' },
      ],
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - invalid payload or unsupported type',
  })
  async upload(
    @Body() body: {
      type: ReportType;
      payload: any;
      persist?: boolean;
    },
  ) {
    return this.reportsUploadService.upload(body);
  }
}
