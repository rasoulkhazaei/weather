import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { StationService } from '../services/station.service';
import { CreateStationDto } from '../dto/create-station.dto';
import { UpdateStationDto } from '../dto/update-station.dto';
import { ApiBody, ApiOperation, ApiParam, ApiTags, ApiQuery } from '@nestjs/swagger';

@ApiTags('Station')
@Controller('stations')
export class StationController {
  constructor(private readonly stationService: StationService) {}

  // Create a new station
  @Post()
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to save station to database (default: true)',
  })
  @ApiOperation({ summary: 'Create a new station' })
  @ApiBody({
    type: CreateStationDto,
    examples: {
      example: {
        summary: 'Valid station example',
        value: {
          stationno: 12345,
          station_name: 'Tehran-Mehrabad',
          station_name_farsi: 'تهران-مهرآباد',
          is_center: true,
          geom: { type: 'Point', coordinates: [51.314, 35.689] },
        },
      },
    },
  })
  async create(
    @Body() createStationDto: CreateStationDto,
    @Query('saveToDb') saveToDb: string
  ) {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const result = await this.stationService.create(createStationDto, shouldSave);
    return {
      data: result,
      savedToDb: shouldSave
    };
  }

  // Get all stations
  @Get()
  findAll() {
    return this.stationService.findAll();
  }

  // Get a single station by stationno
  @Get(':stationno')
  findOne(@Param('stationno') stationno: string) {
    return this.stationService.findOne(+stationno);
  }

  // Update a station by stationno
  @Patch(':stationno')
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to save station update to database (default: true)',
  })
  @ApiOperation({ summary: 'Update a station' })
  @ApiParam({ name: 'stationno', example: 12345 })
  @ApiBody({
    type: UpdateStationDto,
    examples: {
      example: { summary: 'Toggle center flag', value: { is_center: false } },
    },
  })
  async update(
    @Param('stationno') stationno: string,
    @Body() updateStationDto: UpdateStationDto,
    @Query('saveToDb') saveToDb: string
  ) {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const result = await this.stationService.update(+stationno, updateStationDto, shouldSave);
    return {
      data: result,
      savedToDb: shouldSave
    };
  }

  // Delete a station by stationno
  @Delete(':stationno')
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to actually delete station from database (default: true)',
  })
  async remove(
    @Param('stationno') stationno: number,
    @Query('saveToDb') saveToDb: string
  ) {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const result = await this.stationService.remove(+stationno, shouldSave);
    return {
      data: result,
      savedToDb: shouldSave
    };
  }
}
