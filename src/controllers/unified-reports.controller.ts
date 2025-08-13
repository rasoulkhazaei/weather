import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { UnifiedReportsService } from '../services/unified-reports.service';
import { REPORT_TYPES } from '../services/unified-reports.service';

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
        persist: true,
        payload: { lines: ['METAR OIII 091200Z ... ='] },
      },
    },
  })
  upload(@Body() body: any) {
    return this.unifiedService.upload(body);
  }

  @Post('upload-file')
  @ApiOperation({
    summary: 'Upload a report file (multipart) and optionally persist',
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
  @ApiQuery({
    name: 'type',
    required: true,
    example: 'metar',
    description: 'Report type',
    enum: REPORT_TYPES.filter(
      (t) => ['metar', 'synop', 'tafor', 'rafor', 'otherdata', 'warning', 'pendag'].includes(t),
    ),
  })
  @ApiQuery({ name: 'persist', required: false, example: false, description: 'Save to DB (default: true)' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Query('type') type?: string,
    @Query('persist') persist?: string,
  ) {
    const t = (type || '').trim() as any;
    return this.unifiedService.uploadFromFile({
      type: t || undefined,
      persist: String(persist || '').toLowerCase() === 'true',
      file,
    });
  }
}

