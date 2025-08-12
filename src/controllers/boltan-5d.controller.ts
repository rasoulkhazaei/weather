import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Boltan5dService } from '../services/boltan-5d.service';
import { CreateBoltan5dDto } from '../dto/create-boltan-5d.dto';
import { Boltan5D } from '../entities/boltan-5d.entity';

@ApiTags('Boltan 5-Day Weather Forecast')
@Controller('boltan_5d')
export class Boltan5dController {
  constructor(private readonly service: Boltan5dService) {}

  @Post()
  @ApiOperation({ summary: 'Create 5-day boltan' })
  @ApiResponse({ status: 201, type: Boltan5D })
  @ApiBody({ type: CreateBoltan5dDto })
  create(@Body() dto: CreateBoltan5dDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List 5-day boltans' })
  findAll() {
    return this.service.findAll();
  }

  @Get('regions')
  @ApiOperation({ summary: 'Regions list for mapping' })
  getRegions() {
    return this.service.getRegions();
  }

  @Get('regions/lookup')
  @ApiOperation({ summary: 'Lookup regions by Farsi name' })
  lookup(@Query('q') q: string) {
    if (!q || q.trim().length < 1)
      throw new BadRequestException('q is required');
    return this.service.lookupRegionsByFarsiName(q.trim());
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get 5-day boltan by id' })
  @ApiParam({ name: 'id', example: '1' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(+id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update 5-day boltan' })
  @ApiParam({ name: 'id', example: '1' })
  @ApiBody({ type: CreateBoltan5dDto })
  update(@Param('id') id: string, @Body() dto: Partial<CreateBoltan5dDto>) {
    return this.service.update(+id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete 5-day boltan (with backup)' })
  remove(@Param('id') id: string) {
    return this.service.remove(+id);
  }
}
