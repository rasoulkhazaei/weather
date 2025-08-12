import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { StationService } from '../services/station.service';
import { CreateStationDto } from '../dto/create-station.dto';
import { UpdateStationDto } from '../dto/update-station.dto';
import { ApiBody, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';

@ApiTags('Station')
@Controller('stations')
export class StationController {
  constructor(private readonly stationService: StationService) {}

  // Create a new station
  @Post()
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
  create(@Body() createStationDto: CreateStationDto) {
    return this.stationService.create(createStationDto);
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
  @ApiOperation({ summary: 'Update a station' })
  @ApiParam({ name: 'stationno', example: 12345 })
  @ApiBody({
    type: UpdateStationDto,
    examples: {
      example: { summary: 'Toggle center flag', value: { is_center: false } },
    },
  })
  update(
    @Param('stationno') stationno: string,
    @Body() updateStationDto: UpdateStationDto,
  ) {
    return this.stationService.update(+stationno, updateStationDto);
  }

  // Delete a station by stationno
  @Delete(':stationno')
  remove(@Param('stationno') stationno: number) {
    return this.stationService.remove(+stationno);
  }
}
