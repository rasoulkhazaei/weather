// metar.controller.ts
import { Controller, Get, Res } from '@nestjs/common';
import { ApiTags, ApiResponse } from '@nestjs/swagger';
import { MetarService } from '../services/metar.service';
import { MetarDto } from '../dto/metar.dto';
import { Response } from 'express';

@ApiTags('METAR')
@Controller('metars')
export class MetarController {
  constructor(private readonly metarService: MetarService) {}

  @Get('parser')
  @ApiResponse({
    status: 200,
    description: 'Parse METAR data',
    type: [MetarDto],
  })
  async parseMetars(@Res() res: Response) {
    try {
      const result = await this.metarService.parseAndSaveAllMetars();

      // Explicitly parse JSON strings for the response
      // const formattedResult = result.map(metar => {
      //   const formattedMetar = { ...metar };
      //   if (typeof formattedMetar.phenomenons === 'string') {
      //     try {
      //       formattedMetar.phenomenons = JSON.parse(formattedMetar.phenomenons);
      //     } catch (e) {
      //       console.error('Failed to parse phenomenons JSON string in controller:', e);
      //       formattedMetar.phenomenons = [];
      //     }
      //   }
      //   if (typeof formattedMetar.clouds === 'string') {
      //     try {
      //       formattedMetar.clouds = JSON.parse(formattedMetar.clouds);
      //     } catch (e) {
      //       console.error('Failed to parse clouds JSON string in controller:', e);
      //       formattedMetar.clouds = [];
      //     }
      //   }
      //   return formattedMetar;
      // });

      // Manually set Content-Type and stringify the response
      // res.setHeader('Content-Type', 'application/json');
      // return res.status(200).send(JSON.stringify({ success: true, data: formattedResult }));

      // Rely on service to return correctly parsed data and NestJS/Express to serialize
      return res.status(200).json({ success: true, data: result });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}
