// metar.controller.ts
import { Controller, Get, Post, Res, Param, Body } from '@nestjs/common';
import { ApiTags, ApiResponse } from '@nestjs/swagger';
import { MetarService } from '../services/metar.service';
import { MetarDto } from '../dto/metar.dto';
import { GetColumnDataDto } from 'src/dto/report.dto';
import { Response } from 'express';

@ApiTags('METAR')
@Controller('metar')
export class MetarController {
  constructor(
    private readonly metarService: MetarService,
  ) {}

  @Get('parser')
  @ApiResponse({
    status: 200,
    description: 'Parse METAR data',
    type: [MetarDto],
  })
  async parseMetars(@Res() res: Response) {
    try {
      const result = await this.metarService.parseAndSaveAllMetars();
      return res.status(200).json({ success: true, data: result });
    } catch (error) {
      return res.status(500).json({ success: false, message: 'Failed to parse and save METARs.' });
    }
  }

  // Get all METARs (was /report)
  @Get()
  async getAllMetars() {
    return this.metarService.getAllMetars();
  }

  // Read all Columns names (reimplemented)
  @Get('columns-name')
  async getColumns() {
    return this.metarService.getAllColumnsList();
  }

  // Read all data for inputed station (reimplemented)
  @Get(':stationId')
  async findOne(@Param('stationId') stationId: string) {
    return this.metarService.findByStationId(stationId);
  }

  // Read all data from inputed column(s) (reimplemented)
  @Post('columns-data')
  async getColumnDataByName(@Body() body: GetColumnDataDto) {
    return this.metarService.getColumnDataByName(body.columnNames);
  }
}
