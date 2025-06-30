import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ReportService } from '../services/report.service';
import { GetColumnDataDto } from '../dto/report.dto';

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

  @Post('columns-data')
  getColumnDataByName(@Body() body: GetColumnDataDto) {
    return this.reportService.getColumnDataByName(body.columnNames);
  }
}
