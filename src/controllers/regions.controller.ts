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
import { ApiBody, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { CreateRegionDto } from '../dto/create-region.dto';
import { UpdateRegionDto } from '../dto/update-region.dto';

@ApiTags('Region')
@Controller('regions')
export class RegionsController {
  constructor(private readonly regionsService: RegionsService) {}

  // Create a new region
  @Post()
  @ApiOperation({ summary: 'Create a new Region' })
  @ApiBody({
    type: CreateRegionDto,
    examples: {
      example: {
        summary: 'Minimal valid region',
        value: {
          region_id: 100,
          region_name: 'Tehran',
          region_name_farsi: 'تهران',
          region_center_lat: 35.6892,
          region_center_lon: 51.389,
          region_type: 'استان',
          uuid: 'optional-uuid-if-uploaded-geojson-used',
        },
      },
    },
  })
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
  @ApiOperation({ summary: 'Update a Region' })
  @ApiParam({ name: 'region_id', example: 100 })
  @ApiBody({
    type: UpdateRegionDto,
    examples: {
      example: {
        summary: 'Update center point',
        value: { region_center_lat: 35.7, region_center_lon: 51.4 },
      },
    },
  })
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
