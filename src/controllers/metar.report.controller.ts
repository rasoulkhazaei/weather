import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { MetarReportService } from '../services/metar.report.service';
import { GetColumnDataDto } from '../dto/report.dto';

@Controller('metar')
export class MetarReportController {
  constructor(private readonly metartReportService: MetarReportService) {}

  @Get('columns-name')
  getColumns() {
    return this.metartReportService.getAllColumnsList();
  }

  @Get('report')
  findAll() {
    return this.metartReportService.findAll();
  }

  @Get(':stationId')
  findOne(@Param('stationId') stationId: string) {
    return this.metartReportService.findByStationId(stationId);
  }

  @Post('columns-data')
  getColumnDataByName(@Body() body: GetColumnDataDto) {
    return this.metartReportService.getColumnDataByName(body.columnNames);
  }
  /*
  @Post('log')
  historyLog(){ 
  retutn this.metarReportService.historyLog()
}
  */
}
