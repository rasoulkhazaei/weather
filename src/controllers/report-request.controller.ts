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
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to save report request to database (default: true)',
  })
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
  async create(
    @Body() createReportRequestDto: CreateReportRequestDto,
    @Query('saveToDb') saveToDb: string
  ): Promise<any> {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const result = await this.reportRequestService.create(createReportRequestDto, shouldSave);
    return {
      data: result,
      savedToDb: shouldSave
    };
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
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to save report request update to database (default: true)',
  })
  @ApiOperation({ summary: 'Update a report request' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiBody({
    type: UpdateReportRequestDto,
    examples: {
      example: { summary: 'Mark as completed', value: { status: 'DONE' } },
    },
  })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateReportRequestDto: UpdateReportRequestDto,
    @Query('saveToDb') saveToDb: string
  ): Promise<any> {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const result = await this.reportRequestService.update(id, updateReportRequestDto, shouldSave);
    return {
      data: result,
      savedToDb: shouldSave
    };
  }

  @Delete(':id')
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to actually delete report request from database (default: true)',
  })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Query('saveToDb') saveToDb: string
  ): Promise<any> {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const result = await this.reportRequestService.remove(id, shouldSave);
    return {
      data: result,
      savedToDb: shouldSave
    };
  }
}
