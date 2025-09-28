import { Controller, Post, UseInterceptors, UploadedFile, Query } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiQuery, ApiBody, ApiResponse } from '@nestjs/swagger';
import { ReportsFileUploadService } from '../services/reports-file-upload.service';
import { ReportType } from '../services/reports-lookup.service';

@ApiTags('Reports File Upload')
@Controller('reports')
export class ReportsFileUploadController {
  constructor(private readonly reportsFileUploadService: ReportsFileUploadService) {}

  @Post('upload-file')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Upload a report file (multipart) and optionally persist',
    description: 'Upload text files containing report data for various report types',
  })
  @ApiConsumes('multipart/form-data')
  @ApiQuery({
    name: 'type',
    required: true,
    description: 'Type of report in the file',
    enum: ['metar', 'tafor', 'synop', 'rafor', 'warning', 'otherdata', 'pendag'],
    example: 'metar',
  })
  @ApiQuery({
    name: 'persist',
    required: false,
    description: 'Whether to save parsed reports to database (default: true)',
    example: true,
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Report file to upload',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'File uploaded and parsed successfully',
    schema: {
      type: 'array',
      items: { type: 'object' },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - invalid file or unsupported type',
  })
  async uploadFromFile(
    @UploadedFile() file: Express.Multer.File,
    @Query('type') type: ReportType,
    @Query('persist') persist?: boolean,
  ) {
    return this.reportsFileUploadService.uploadFromFile({
      type,
      persist: persist !== undefined ? persist === true : true,
      file,
    });
  }
}
