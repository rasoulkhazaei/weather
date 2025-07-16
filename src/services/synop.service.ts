import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { spawn } from 'child_process';
import * as path from 'path';
import { Synop } from 'src/entities/synop.entity';
import { Repository } from 'typeorm';
import { FileReaderService } from './file-reader.service';

@Injectable()
export class SynopService {
  constructor(
    @InjectRepository(Synop)
    private readonly synopRepository: Repository<Synop>,
    private readonly fileReaderService: FileReaderService,
  ) {}
  // Get All Reports (Real Time Data)
  async findAll(): Promise<Synop[]> {
    return await this.synopRepository.find();
  }

  // Get Report by id (Real Time Data)
  async findByStationNumber(station_no: number): Promise<Synop[]> {
    const synopData = await this.synopRepository.find({
      where: { station_no },
    });
    if (!synopData) {
      throw new NotFoundException('گزارش با این شماره ایستگاه یافت نشد!');
    }
    return synopData;
  }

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

    // Convert array of column names to an object with boolean values
    const selectObject = columnNames.reduce(
      (acc, columnName) => {
        acc[columnName] = true;
        return acc;
      },
      {} as Record<string, boolean>,
    );

    return this.synopRepository.find({
      select: selectObject,
    });
  }

  // Decode Synop data (one file)
  decodeSynop(synopCode: string): Promise<any> {
    if (!synopCode || synopCode === 'undefined') {
      return Promise.reject(
        'synopCode is required and must be a valid string.',
      );
    }
    return new Promise((resolve, reject) => {
      const scriptPath = path.resolve(
        process.cwd(),
        'src',
        'scripts',
        'decode_synop.py',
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

  async extractSynopCodesFromFile() {
    const allContent = await this.fileReaderService.getLatestFileData();
    const synopCodes = allContent
      .split('\n') // \r\n
      .map((line) => line.trim())
      .filter((line) => line !== '');
    return synopCodes;
  }
  // Decode Synop Data (Multiple)
  async decodeMultipleSynopCodes(synopCodes: string[]): Promise<any[]> {
    const decodedResults = await Promise.all(
      synopCodes.map((code) => this.decodeSynop(code)),
    );
    return decodedResults;
  }

  //
  async decodeLatestSynopFile(): Promise<any[]> {
    const synopCodes = await this.extractSynopCodesFromFile();

    if (!synopCodes || synopCodes.length === 0) {
      console.warn('[SynopService] No synop codes found in latest file.');
      return [];
    }

    const decoded = await this.decodeMultipleSynopCodes(synopCodes);

    return decoded;
  }

  // Merg and Fetch New Data On DB
}
