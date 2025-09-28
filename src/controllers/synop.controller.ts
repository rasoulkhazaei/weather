import {
  Controller,
  Get,
  Post,
  Body,
  BadRequestException,
  Param,
} from '@nestjs/common';
import { SynopService } from '../services/synop.service';
import { SynopQueryService } from 'src/services/synop-query.service';
import { SynopQueryDto } from 'src/dto/synop-query.dto';

// For more Readablity , Numbers added for each method (also in service file)
@Controller('synop')
export class SynopController {
  constructor(
    private readonly synopService: SynopService,
    private readonly svc: SynopQueryService,
  ) {}

  // 1 - Get Realtime Data (Latest Data from synop Table)
  @Get('latest')
  latestSynopData() {
    return this.synopService.latestSynopData();
  }

  // 2 - Get Realtime Data By station ID
  @Get('latest/:station_id')
  findSingleSynopDataByStationId(@Param('station_id') station_id: number) {
    return this.synopService.findSingleSynopDataByStationId(station_id);
  }

  // 3 - Get log(historic) Data By station ID
  @Get('log/:station_id')
  getLogDataByStationId(@Param('station_id') station_id: number) {
    return this.synopService.getLogDataByStationId(station_id);
  }

  // 4 - Get columns name
  @Get('latest/columns-name')
  getAllSynopColumnsList() {
    return this.synopService.getAllSynopColumnsList();
  }

  // 5 - Get synop-log Table Column's Names
  @Get('log/columns-name')
  getAllSynopLogColumnsList() {
    return this.synopService.getAllSynopLogColumnsList();
  }

  // 6 - Receive Latest Data By Custom Filters
  @Post('latest/filter')
  async queryLatest(@Body() dto: SynopQueryDto) {
    return await this.svc.querySynop(dto);
  }
  // 7 - Receive Log (Hitoric) Data By Custom Filters
  @Post('log/filter')
  async queryLog(@Body() dto: SynopQueryDto) {
    return await this.svc.querySynopLog(dto);
  }
  // 8 - add a single synop code by user
  @Post('decode/single-code')
  async addSingleSynop(@Body('synopCode') synopCode: string) {
    if (!synopCode) {
      throw new BadRequestException('کد سینوپ الزامی است');
    }
    return this.synopService.saveSingleSynopCode(synopCode);
  }
}
