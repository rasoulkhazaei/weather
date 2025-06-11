import { Controller, Get, Param } from '@nestjs/common';
import { ReportService } from '../services/report.service';

@Controller('report')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}
  @Get('columns-name')
  getColumns() {
    return this.reportService.getAllColumnsList();
  }

  @Get()
  findAll() {
    return this.reportService.findAll();
  }

  @Get(':stationId')
  findOne(@Param('stationId') stationId: string) {
    return this.reportService.findByStationId(stationId);
  }
}
