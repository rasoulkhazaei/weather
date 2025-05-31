import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { RegionsService } from '../services/regions.service';
import { CreateRegionDto } from '../dto/create-region.dto';
import { UpdateRegionDto } from '../dto/update-region.dto';

@Controller('regions')
export class RegionsController {
  constructor(private readonly regionsService: RegionsService) {}

  // Create a new region
  @Post()
  async create(@Body() createRegionDto: CreateRegionDto) {
    return this.regionsService.create(createRegionDto);
  }

  // Get all regions
  @Get()
  findAll() {
    return this.regionsService.findAll();
  }

  // Get a region by id
  @Get(':region_id')
  findOne(@Param('region_id') region_id: string) {
    return this.regionsService.findOne(+region_id);
  }

  // Update a region by id
  @Patch(':region_id')
  update(
    @Param('region_id') region_id: string,
    @Body() updateRegionDto: UpdateRegionDto,
  ) {
    return this.regionsService.update(+region_id, updateRegionDto);
  }

  // Delete a region by id
  @Delete(':region_id')
  remove(@Param('region_id') region_id: string) {
    return this.regionsService.remove(+region_id);
  }

  // Find all regions by region_type (from these: "پدافندی","هواشناسی","استان")
  @Get('region_type/:region_type')
  findByRegionType(@Param('region_type') region_type: string) {
    return this.regionsService.findByRegionType(region_type);
  }
}
