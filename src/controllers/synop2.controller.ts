import {
  Controller,
  Get,
  Param,
  Post,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { Synop2Service } from '../services/synop2.service';
import { SynopQuery2Service } from '../services/synop.query2.service';
import { SynopQueryDto } from '../dto/synop-query.dto';

@Controller('synop2')
export class Synop2Controller {
  constructor(
    private readonly synop2Service: Synop2Service,
    private readonly synopQuery2Service: SynopQuery2Service,
  ) {}

  // 1 - Get All Latest (Realtime) Data from synop2
  @Get('latest')
  async getLatestSynop2Data() {
    return await this.synop2Service.latestSynop2Data();
  }

  // 2 - Get Latest (Realtime) Data by station_id from synop2
  @Get('latest/:stationId')
  async getSingleSynop2DataByStationId(
    @Param('stationId', ParseIntPipe) stationId: number,
  ) {
    return await this.synop2Service.findSingleSynop2DataByStationId(stationId);
  }

  // 3 - Get Log (historic) Data by station_id from synop_log2
  @Get('log/:stationId')
  async getLog2DataByStationId(
    @Param('stationId', ParseIntPipe) stationId: number,
  ) {
    return await this.synop2Service.getLog2DataByStationId(stationId);
  }

  // 4 - Get synop2 columns list
  @Get('columns')
  async getSynop2Columns() {
    return await this.synop2Service.getAllSynop2ColumnsList();
  }

  // 5 - Get synop_log2 columns list
  @Get('log-columns')
  async getSynopLog2Columns() {
    return await this.synop2Service.getAllSynopLog2ColumnsList();
  }

  // 6 - Query synop2 (latest) with filters
  @Post('query')
  async querySynop2(@Body() payload: SynopQueryDto) {
    return await this.synopQuery2Service.querySynop2(payload);
  }

  // 7 - Query synop_log2 (historic) with filters
  @Post('query-log')
  async querySynopLog2(@Body() payload: SynopQueryDto) {
    return await this.synopQuery2Service.querySynopLog2(payload);
  }

  // 8 - Save single synop code to synop2
  @Post('save')
  async saveSingleSynopCode(@Body('synopCode') synopCode: string) {
    return await this.synop2Service.saveSingleSynopCode(synopCode);
  }
}
