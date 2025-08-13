import {
  BadRequestException,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { Response } from 'express';
import {
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { PdfService } from '../services/pdf.service';

@ApiTags('PDF Reports')
@Controller('pdf')
export class PdfController {
  constructor(private readonly pdfService: PdfService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload a PDF report (filename.report.pdf)' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
        filename: { type: 'string', example: 'example.report.pdf' },
      },
    },
  })
  upload(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('file required');
    const filename = (file.originalname || '').trim();
    return this.pdfService.savePdf(filename, file.buffer);
  }

  @Get()
  @ApiOperation({ summary: 'List all PDF reports (optional filter by type)' })
  @ApiQuery({
    name: 'type',
    required: false,
    description: 'Filter by report type',
  })
  list(@Query('type') type?: string) {
    const normalized = (type ?? '').trim();
    return this.pdfService.listPdfs(normalized || undefined);
  }

  @Get(':filename')
  @ApiOperation({ summary: 'Download a PDF report by file name' })
  @ApiParam({ name: 'filename', example: 'example.report.pdf' })
  download(@Param('filename') filename: string, @Res() res: Response) {
    const stream = this.pdfService.getPdfStream(filename);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    stream.pipe(res);
  }
}
