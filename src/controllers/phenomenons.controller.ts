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
import { PhenomenonsService } from '../services/phenomenons.service';
import { CreatePhenomenonDto } from '../dto/create-phenomenon.dto';
import { UpdatePhenomenonDto } from '../dto/update-phenomenon.dto';
import { ApiBody, ApiOperation, ApiParam, ApiTags, ApiQuery } from '@nestjs/swagger';

@ApiTags('Phenomenons')
@Controller('phenomenons')
export class PhenomenonsController {
  constructor(private readonly phenomenonsService: PhenomenonsService) {}

  @Post()
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to save phenomenon to database (default: true)',
  })
  @ApiOperation({ summary: 'Create a phenomenon' })
  @ApiBody({
    type: CreatePhenomenonDto,
    examples: {
      example: {
        summary: 'Valid phenomenon',
        value: {
          phid1: 'RA',
          description: 'Rain',
          description_farsi: 'باران',
          icon: 'rain',
        },
      },
    },
  })
  async create(
    @Body() createPhenomenonDto: CreatePhenomenonDto,
    @Query('saveToDb') saveToDb: string
  ) {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const result = await this.phenomenonsService.create(createPhenomenonDto, shouldSave);
    return {
      data: result,
      savedToDb: shouldSave
    };
  }

  @Get()
  findAll() {
    return this.phenomenonsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.phenomenonsService.findOne(id);
  }

  @Patch(':id')
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to save phenomenon update to database (default: true)',
  })
  @ApiOperation({ summary: 'Update phenomenon' })
  @ApiParam({ name: 'id', example: 'RA' })
  @ApiBody({
    type: UpdatePhenomenonDto,
    examples: {
      example: { summary: 'Change icon', value: { icon: 'rain-heavy' } },
    },
  })
  async update(
    @Param('id') id: string,
    @Body() updatePhenomenonDto: UpdatePhenomenonDto,
    @Query('saveToDb') saveToDb: string
  ) {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const result = await this.phenomenonsService.update(id, updatePhenomenonDto, shouldSave);
    return {
      data: result,
      savedToDb: shouldSave
    };
  }

  @Delete(':id')
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to actually delete phenomenon from database (default: true)',
  })
  async remove(
    @Param('id') id: string,
    @Query('saveToDb') saveToDb: string
  ) {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const result = await this.phenomenonsService.remove(id, shouldSave);
    return {
      data: result,
      savedToDb: shouldSave
    };
  }
}
