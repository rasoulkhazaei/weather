import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { ReportRequestService } from '../services/report-request.service';
import { CreateReportRequestDto } from '../dto/create-report-request.dto';
import { UpdateReportRequestDto } from '../dto/update-report-request.dto';
import { ReportRequest } from '../entities/report-request.entity';
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Report Requests')
@Controller('report-requests')
export class ReportRequestController {
  constructor(private readonly reportRequestService: ReportRequestService) {}

  @Post()
  @ApiOperation({ summary: 'Create a report request' })
  @ApiBody({
    type: CreateReportRequestDto,
    examples: {
      example: {
        summary: 'Valid report request',
        value: {
          requesterName: 'John Doe',
          requesterEmail: 'user@example.com',
          reportType: 'METAR',
          description: 'Latest METARs for OIII from 2025-08-09 to 2025-08-10',
          stationId: 'OIII',
          priority: 'medium',
        },
      },
    },
  })
  create(
    @Body() createReportRequestDto: CreateReportRequestDto,
  ): Promise<ReportRequest> {
    return this.reportRequestService.create(createReportRequestDto);
  }

  @Get()
  @ApiOperation({ summary: 'List report requests' })
  @ApiQuery({ name: 'status', required: false, example: 'PENDING' })
  findAll(@Query('status') status?: string): Promise<ReportRequest[]> {
    if (status) {
      return this.reportRequestService.findByStatus(status);
    }
    return this.reportRequestService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<ReportRequest> {
    return this.reportRequestService.findOne(id);
  }

  @Get('requester/:email')
  findByRequesterEmail(
    @Param('email') email: string,
  ): Promise<ReportRequest[]> {
    return this.reportRequestService.findByRequesterEmail(email);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a report request' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiBody({
    type: UpdateReportRequestDto,
    examples: {
      example: { summary: 'Mark as completed', value: { status: 'DONE' } },
    },
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateReportRequestDto: UpdateReportRequestDto,
  ): Promise<ReportRequest> {
    return this.reportRequestService.update(id, updateReportRequestDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.reportRequestService.remove(id);
  }
}
