import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import { PendagService } from '../services/pendag.service';
import { CreatePendagDto } from '../dto/create-pendag.dto';
import { UpdatePendagDto } from '../dto/update-pendag.dto';
import { Pendag } from '../entities/pendag.entity';
import { ApiBody, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';

@ApiTags('Pendag')
@Controller('pendag')
export class PendagController {
  constructor(private readonly pendagService: PendagService) {}

  @Post('parse')
  @ApiOperation({ summary: 'Parse and save PENDAG reports from havabin/pendag' })
  async parseAndSaveAll(): Promise<Pendag[]> {
    return this.pendagService.parseAndSaveAllPendags();
  }

  @Post()
  @ApiOperation({ summary: 'Create a Pendag record' })
  @ApiBody({
    type: CreatePendagDto,
    examples: {
      example: {
        summary: 'Manual pendag entry',
        value: {
          stationId: '12345',
          stationName: 'Tehran-Mehrabad',
          stationNameFarsi: 'تهران-مهرآباد',
          otherdata: 'PENDAG 12345 091200Z TEMP/25 ... =',
          temperature: 25,
          reporttime: '2025-08-09T09:12:00.000Z',
        },
      },
    },
  })
  create(@Body() createPendagDto: CreatePendagDto): Promise<Pendag> {
    return this.pendagService.create(createPendagDto);
  }

  @Get()
  findAll(): Promise<Pendag[]> {
    return this.pendagService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Pendag> {
    return this.pendagService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a Pendag record' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiBody({
    type: UpdatePendagDto,
    examples: {
      example: {
        summary: 'Change temperature',
        value: { temperature: 21 },
      },
    },
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePendagDto: UpdatePendagDto,
  ): Promise<Pendag> {
    return this.pendagService.update(id, updatePendagDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.pendagService.remove(id);
  }
}
