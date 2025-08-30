import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { PendagService } from '../services/pendag.service';
import { CreatePendagDto } from '../dto/create-pendag.dto';
import { UpdatePendagDto } from '../dto/update-pendag.dto';
import { Pendag } from '../entities/pendag.entity';
import { ApiBody, ApiOperation, ApiParam, ApiTags, ApiQuery } from '@nestjs/swagger';

@ApiTags('Pendag')
@Controller('pendag')
export class PendagController {
  constructor(private readonly pendagService: PendagService) {}

  @Get('parse')
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to save parsed PENDAGs to database (default: true)',
  })
  @ApiOperation({ summary: 'Parse and save PENDAG reports from havabin/pendag' })
  async parseAndSaveAll(@Query('saveToDb') saveToDb: string): Promise<any> {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const result = await this.pendagService.parseAndSaveAllPendags(shouldSave);
    return {
      data: result,
      savedToDb: shouldSave,
      count: result.length
    };
  }

  @Post()
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to save PENDAG to database (default: true)',
  })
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
  async create(
    @Body() createPendagDto: CreatePendagDto,
    @Query('saveToDb') saveToDb: string
  ): Promise<any> {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const result = await this.pendagService.create(createPendagDto, shouldSave);
    return {
      data: result,
      savedToDb: shouldSave
    };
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
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to save PENDAG update to database (default: true)',
  })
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
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePendagDto: UpdatePendagDto,
    @Query('saveToDb') saveToDb: string
  ): Promise<any> {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const result = await this.pendagService.update(id, updatePendagDto, shouldSave);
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
    description: 'Whether to actually delete PENDAG from database (default: true)',
  })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Query('saveToDb') saveToDb: string
  ): Promise<any> {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const result = await this.pendagService.remove(id, shouldSave);
    return {
      data: result,
      savedToDb: shouldSave
    };
  }
}
