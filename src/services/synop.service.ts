import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { spawn } from 'child_process';
import * as path from 'path';
import { Synop } from 'src/entities/synop.entity';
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

  // Get Report by id (Real Time Data)

  // Get Column List

  // Get Column(s) Data by Column Name(s)

  // Decode Synop data into JSON Format
  decodeSynop(synopCode: string): Promise<any> {
    if (!synopCode || synopCode === 'undefined') {
      return Promise.reject(
        'synopCode is required and must be a valid string.',
      );
    }
    return new Promise((resolve, reject) => {
      const scriptPath = path.resolve(
        '/home/client122/Desktop/a-jose/weather/Production/1 july/src/scripts/decode_synop.py',
      );

      console.log('Executing with spawn:', scriptPath);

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
          resolve(result);
        } catch (parseError) {
          reject(`Failed to parse JSON: ${parseError}`);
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

/*
  // Get All Reports (Real Time Data)
  async findAll(): Promise<Metar[]> {}

  // Get Report by id (Real Time Data)
  async findByStationId(stationId: string): Promise<Metar[]> {}

  // Get Column List
  async getAllColumnsList(): Promise<string[]> {}

  // Get Column(s) Data by Column Name(s)
  async getColumnDataByName(columnNames: string[]): Promise<any[]> {}
  */
