// import { Controller, Get, Query } from '@nestjs/common';
// import { PeriodReportService } from '../services/period-report.service';
// // import { Timestamp } from 'typeorm';

// @Controller('period-report')
// export class PeriodReportController {
//   constructor(private readonly periodReportService: PeriodReportService) {}

//   // get reports by stationId and time zone(start-stop)
//   @Get()
//   async getReportsByStationId(
//     @Query('stationId') stationId: string,
//     @Query('start') start: string,
//     @Query('stop') stop: string,
//   ) {
//     const data = await this.periodReportService.find(stationId, start, stop);
//     return data;
//   }

//   // generate random data
//   @Get('generate-data')
//   startGenerateData() {
//     this.periodReportService.startLoopedRecordData();
//   }
// }
