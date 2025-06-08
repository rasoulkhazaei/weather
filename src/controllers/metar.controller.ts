// metar.controller.ts
import { Controller, Get, Post, Res, Query } from '@nestjs/common';
import { ApiTags, ApiResponse, ApiQuery, ApiOperation } from '@nestjs/swagger';
import { MetarService } from '../services/metar.service';
import { MetarDto } from '../dto/metar.dto';
import { Response } from 'express';

@ApiTags('METAR')
@Controller('metar')
export class MetarController {
  constructor(private readonly metarService: MetarService) {}

  @Post('parser')
  @ApiOperation({ summary: 'Parse and save METAR data from files' })
  @ApiResponse({ 
    status: 200, 
    description: 'Successfully parsed and saved METAR data',
    type: [MetarDto]
  })
  @ApiResponse({ 
    status: 500, 
    description: 'Error parsing METAR data'
  })
  async parseMetars(@Res() res: Response) {
    try {
      const result = await this.metarService.parseAndSaveAllMetars();
      return res.status(200).json({ success: true, data: result });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  @Get('search')
  @ApiOperation({ summary: 'Search METAR data with various criteria' })
  @ApiResponse({ 
    status: 200, 
    description: 'Successfully retrieved METAR data',
    type: [MetarDto]
  })
  @ApiResponse({ 
    status: 500, 
    description: 'Error searching METAR data'
  })
  @ApiQuery({ 
    name: 'stationId', 
    required: false,
    description: 'Station identifier (e.g., OIII)'
  })
  @ApiQuery({ 
    name: 'startDate', 
    required: false,
    description: 'Start date in ISO format (e.g., 2024-03-20T00:00:00Z)'
  })
  @ApiQuery({ 
    name: 'endDate', 
    required: false,
    description: 'End date in ISO format (e.g., 2024-03-21T00:00:00Z)'
  })
  @ApiQuery({ 
    name: 'temperatureMin', 
    required: false,
    description: 'Minimum temperature in Celsius'
  })
  @ApiQuery({ 
    name: 'temperatureMax', 
    required: false,
    description: 'Maximum temperature in Celsius'
  })
  @ApiQuery({ 
    name: 'windSpeedMin', 
    required: false,
    description: 'Minimum wind speed in knots'
  })
  @ApiQuery({ 
    name: 'windSpeedMax', 
    required: false,
    description: 'Maximum wind speed in knots'
  })
  @ApiQuery({ 
    name: 'visibilityMin', 
    required: false,
    description: 'Minimum visibility in meters'
  })
  @ApiQuery({ 
    name: 'visibilityMax', 
    required: false,
    description: 'Maximum visibility in meters'
  })
  @ApiQuery({ 
    name: 'pressureMin', 
    required: false,
    description: 'Minimum pressure in inHg'
  })
  @ApiQuery({ 
    name: 'pressureMax', 
    required: false,
    description: 'Maximum pressure in inHg'
  })
  @ApiQuery({ 
    name: 'isCAVOK', 
    required: false,
    description: 'Filter for CAVOK conditions (true/false)'
  })
  @ApiQuery({ 
    name: 'phenomenon', 
    required: false,
    description: 'Weather phenomenon code (e.g., RA for rain)'
  })
  @ApiQuery({ 
    name: 'cloudType', 
    required: false,
    description: 'Cloud type (e.g., FEW, SCT, BKN, OVC)'
  })
  async searchMetars(
    @Res() res: Response,
    @Query('stationId') stationId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('temperatureMin') temperatureMin?: string,
    @Query('temperatureMax') temperatureMax?: string,
    @Query('windSpeedMin') windSpeedMin?: string,
    @Query('windSpeedMax') windSpeedMax?: string,
    @Query('visibilityMin') visibilityMin?: string,
    @Query('visibilityMax') visibilityMax?: string,
    @Query('pressureMin') pressureMin?: string,
    @Query('pressureMax') pressureMax?: string,
    @Query('isCAVOK') isCAVOK?: string,
    @Query('phenomenon') phenomenon?: string,
    @Query('cloudType') cloudType?: string
  ) {
    try {
      const criteria = {
        stationId,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        temperatureMin: temperatureMin ? parseFloat(temperatureMin) : undefined,
        temperatureMax: temperatureMax ? parseFloat(temperatureMax) : undefined,
        windSpeedMin: windSpeedMin ? parseFloat(windSpeedMin) : undefined,
        windSpeedMax: windSpeedMax ? parseFloat(windSpeedMax) : undefined,
        visibilityMin: visibilityMin ? parseFloat(visibilityMin) : undefined,
        visibilityMax: visibilityMax ? parseFloat(visibilityMax) : undefined,
        pressureMin: pressureMin ? parseFloat(pressureMin) : undefined,
        pressureMax: pressureMax ? parseFloat(pressureMax) : undefined,
        isCAVOK: isCAVOK ? isCAVOK.toLowerCase() === 'true' : undefined,
        phenomenon,
        cloudType
      };

      const result = await this.metarService.searchMetars(criteria);
      return res.json(result);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
}