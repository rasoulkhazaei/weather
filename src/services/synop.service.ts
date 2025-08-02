import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { spawn } from 'child_process';
import * as path from 'path';
import { Synop } from '../entities/synop.entity';
import { Repository } from 'typeorm';
import { Report } from '../entities/report.entity';
import { PeriodReport } from '../entities/period-report.entity';

@Injectable()
export class SynopService {
  constructor(
    @InjectRepository(Synop)
    private readonly synopRepository: Repository<Synop>,
    @InjectRepository(Report)
    private reportRepository: Repository<Report>,
    @InjectRepository(PeriodReport)
    private periodReportRepository: Repository<PeriodReport>,
  ) {}
  // Get All Reports (Real Time Data)
  async findAll(): Promise<Synop[]> {
    return await this.synopRepository.find();
  }

  // // Get Report by station_no (Real Time Data)
  // async findByStationNumber(station_no: number): Promise<Synop[]> {
  //   const synopData = await this.synopRepository.find({
  //     where: { station_id },
  //   });
  //   if (!synopData) {
  //     throw new NotFoundException('گزارش با این شماره ایستگاه یافت نشد!');
  //   }
  //   return synopData;
  // }

  // Get Column List
  async getAllColumnsList(): Promise<string[]> {
    const metadata = this.synopRepository.metadata;
    return metadata.columns.map((column) => column.propertyName);
  }

  // Get Column(s) Data by Column Name(s)
  async getColumnDataByName(columnNames: string[]): Promise<any[]> {
    if (!columnNames || columnNames.length === 0) {
      throw new NotFoundException(`نام ستون‌ مشخص نشده است!`);
    }

    const columns = await this.getAllColumnsList();
    const invalidColumns = columnNames.filter(
      (name) => !columns.includes(name),
    );

    if (invalidColumns.length > 0) {
      throw new NotFoundException(
        `ستون‌های نامعتبر: ${invalidColumns.join(', ')}`,
      );
    }
    return new Promise((resolve, reject) => {
      const scriptPath = path.resolve(
        process.cwd(),
        'src',
        'scripts',
        'decode_synop.py',
      );
      const pythonProcess = spawn('python3', [scriptPath, synopCode]);

      let stdoutData = '';
      let stderrData = '';

      pythonProcess.stdout.on('data', (data) => {
        stdoutData += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        stderrData += data.toString();
      });

      pythonProcess.on('close', (code) => {
        if (code !== 0) {
          console.error('Python exited with error code:', code);
          console.error('stderr:', stderrData);
          return reject(stderrData);
        }

        try {
          const result = JSON.parse(stdoutData);
          // console.log('Python script output:', result); // Uncomment for debugging
          resolve(result);
        } catch (err) {
          reject(`Failed to parse JSON: ${err}`);
        }
      });
    });
  }

  async saveParsedSynop(parsed: any) {
    // Save to Report (append-only)
    const reportEntity = this.reportRepository.create({
      stationId: parsed.stationId,
      reportTime: parsed.reportTime,
      rawText: parsed.rawText,
      type: 'synop',
    });
    await this.reportRepository.save(reportEntity);
    // Upsert to PeriodReport (delete old, insert new)
    await this.periodReportRepository.delete({ stationId: parsed.stationId, type: 'synop' });
    const periodReport = this.periodReportRepository.create({
      stationId: parsed.stationId,
      reportTime: parsed.reportTime,
      type: 'synop',
    });
    await this.periodReportRepository.save(periodReport);
  }
}
