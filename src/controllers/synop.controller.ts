import { Controller, Get, Post, Body } from '@nestjs/common';
import { SynopService } from '../services/synop.service';

@Controller('synop')
export class SynopController {
  constructor(private readonly synopService: SynopService) {}

  @Post('decode')
  decode(@Body('synopCode') synopCode: string) {
    return this.synopService.decodeSynop(synopCode);
  }

  @Get('decode-latest')
  async decodeLatestFile() {
    return await this.synopService.decodeLatestSynopFile();
  }

  @Get('columns-name')
  getAllColumnsList() {
    return this.synopService.getAllColumnsList();
  }

  /*
  @Post('columns-data')

  @Get({stationId})

  @Get('log')

  */
}
