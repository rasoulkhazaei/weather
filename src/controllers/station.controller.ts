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

@Controller('stations')
export class StationController {
  constructor(private readonly stationService: StationService) {}

  // Create a new station
  @Post()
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
