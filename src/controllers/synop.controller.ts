import { Controller, Get, Post, Body } from '@nestjs/common';
import { SynopService } from '../services/synop.service';

@Controller('synop')
export class SynopController {
  constructor(private readonly synopService: SynopService) {}

  // Get Real-Time Data
  @Get('report')
  async decodeLatestFile() {
    return await this.synopService.decodeLatestSynopFile();
  }

  // Get by station nomber
  // @Get({ station_no })

  // Get columns name
  @Get('columns-name')
  getAllColumnsList() {
    return this.synopService.getAllColumnsList();
  }

  // Decode a single synop code
  @Post('decode')
  decode(@Body('synopCode') synopCode: string) {
    return this.synopService.decodeSynop(synopCode);
  }

  /*
  @Post('columns-data')

  

  @Get('log')

  */
}
