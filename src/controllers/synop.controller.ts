import { Controller, Post, Body } from '@nestjs/common';
import { SynopService } from '../services/synop.service';

@Controller('synop')
export class SynopController {
  constructor(private readonly synopService: SynopService) {}

  @Post('decode')
  decode(@Body('synopCode') synopCode: string) {
    return this.synopService.decodeSynop(synopCode);
  }

  /*
  @Get('columns-name')

  @Post('columns-data')

  @Get('report')

  @Get({stationId})

  @Get('log')

  */
}
