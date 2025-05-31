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

@Controller('phenomenons')
export class PhenomenonsController {
  constructor(private readonly phenomenonsService: PhenomenonsService) {}

  @Post()
  create(@Body() createPhenomenonDto: CreatePhenomenonDto) {
    return this.phenomenonsService.create(createPhenomenonDto);
  }

  @Get()
  findAll() {
    return this.phenomenonsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.phenomenonsService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updatePhenomenonDto: UpdatePhenomenonDto,
  ) {
    return this.phenomenonsService.update(+id, updatePhenomenonDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.phenomenonsService.remove(+id);
  }
}
