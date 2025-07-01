import { Controller, Get, Post, Param } from '@nestjs/common';
import { SynopReportService } from '../services/synop.report.service';

@Controller('synop-report')
export class SynopReportController {
  constructor(private readonly synopReportService: SynopReportService) {}

  @Post()
  create() {
    return this.synopReportService.create();
  }

  @Get()
  findAll() {
    return this.synopReportService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.synopReportService.findOne(+id);
  }
}
