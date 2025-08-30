import { RaforService } from '../services/rafor.service';
import { Rafor } from '../entities/rafor.entity';
import { Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags, ApiQuery } from '@nestjs/swagger';

@ApiTags('Rafor')
@Controller('rafor')
export class RaforController {
  constructor(private readonly raforService: RaforService) {}

  @Get('parse')
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to save parsed RAFORs to database (default: true)',
  })
  @ApiOperation({ summary: 'Parse and save RAFOR reports' })
  async parseRafors(@Query('saveToDb') saveToDb: string): Promise<any> {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const result = await this.raforService.parseAndSaveAllRafors(shouldSave);
    return {
      data: result,
      savedToDb: shouldSave,
      count: result.length
    };
  }

  @Get('latest/:regionId')
  @ApiOperation({ summary: 'Get latest RAFOR by region' })
  @ApiParam({ name: 'regionId', example: '10' })
  async getLatestRaforForRegion(
    @Param('regionId') regionId: string,
  ): Promise<Rafor | null> {
    return await this.raforService.getLatestRaforForRegion(regionId);
  }
}
