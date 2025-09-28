import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { PhenomenonsService } from '../services/phenomenons.service';
import { CreatePhenomenonDto } from '../dto/create-phenomenon.dto';
import { UpdatePhenomenonDto } from '../dto/update-phenomenon.dto';
import { ApiBody, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';

@ApiTags('Phenomenons')
@Controller('phenomenons')
export class PhenomenonsController {
  constructor(private readonly phenomenonsService: PhenomenonsService) {}

  @Post()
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
  create(@Body() createPhenomenonDto: CreatePhenomenonDto) {
    return this.phenomenonsService.create(createPhenomenonDto);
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
  @ApiOperation({ summary: 'Update phenomenon' })
  @ApiParam({ name: 'id', example: 'RA' })
  @ApiBody({
    type: UpdatePhenomenonDto,
    examples: {
      example: { summary: 'Change icon', value: { icon: 'rain-heavy' } },
    },
  })
  update(
    @Param('id') id: string,
    @Body() updatePhenomenonDto: UpdatePhenomenonDto,
  ) {
    return this.phenomenonsService.update(id, updatePhenomenonDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.phenomenonsService.remove(id);
  }
}
