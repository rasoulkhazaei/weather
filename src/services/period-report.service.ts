// import { Injectable } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository, Between, ILike } from 'typeorm';
// import { PeriodReport } from '../entities/period-report.entity';
// import { DataGeneratorService } from '../data-generator/data-generator.service';

// @Injectable()
// export class PeriodReportService {
//   constructor(
//     @InjectRepository(PeriodReport) //periodReport
//     private readonly preiodReportReopsitory: Repository<PeriodReport>,
//     private readonly randomDataService: DataGeneratorService,
//   ) {}

//   // Get Reports by stationId and Time zone (start-stop)
//   async find(stationId: string, start: string, stop: string) {
//     const data = this.preiodReportReopsitory.find({
//       where: {
//         stationId: ILike(stationId),
//         reportTime: Between(start, stop),
//       },
//     });
//     if (!data) {
//       throw new Error('No data found');
//     }
//     return data;
//   }

//   async startLoopedRecordData() {
//     let i = 0;
//     while (i < 20) {
//       await this.recordData();
//       // await new Promise((resolve) => setTimeout(resolve, 1000));
//       i++;
//     }
//   }

//   async recordData() {
//     const data = this.randomDataService.generateRandomData();
//     const periodReport = this.preiodReportReopsitory.create(data);
//     await this.preiodReportReopsitory.save(periodReport);
//   }
// }
