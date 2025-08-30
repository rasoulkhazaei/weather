import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { SynopService } from '../services/synop.service';

// For more Readablity , Numbers added for each method (also in service file)
@Controller('synop')
export class SynopController {
  constructor(private readonly synopService: SynopService) {}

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
  @Get('latest-columns-name')
  getAllSynopColumnsList() {
    return this.synopService.getAllSynopColumnsList();
  }

  // 5 - Get synop-log Table Column's Names
  @Get('log-columns-name')
  getAllSynopLogColumnsList() {
    return this.synopService.getAllSynopLogColumnsList();
  }

  // 6 - Receive Latest Data By Custom Filters
  // @Post('Latest')

  // 7 - Receive Log (Hitoric) Data By Custom Filters
  // @Post('log')

  // 8 - add a single synop code by user
  @Post('single-code')
  async addSingleSynop(
    @Body('synopCode') synopCode: string,
    @Query('saveToDb') saveToDb: string
  ) {
    if (!synopCode) {
      throw new BadRequestException('کد سینوپ الزامی است');
    }
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const result = await this.synopService.saveSingleSynopCode(synopCode, shouldSave);
    return {
      data: result,
      savedToDb: shouldSave
    };
  }
}
