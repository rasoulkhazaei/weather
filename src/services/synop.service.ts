import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { spawn } from 'child_process';
import * as path from 'path';
import { Synop } from '../entities/synop.entity';
import { Repository } from 'typeorm';
import { FileReaderService } from './file-reader.service';
import { Station } from '../entities/station.entity';
import { StationService } from './station.service';
@Injectable()
export class SynopService {
  constructor(
    @InjectRepository(Synop)
    private readonly synopRepository: Repository<Synop>,
    @InjectRepository(Station)
    private readonly stationRepository: Repository<Station>,
    private readonly fileReaderService: FileReaderService,
    private readonly stationService: StationService,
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

  // Python Script to Decode Synop Code
  private runPythonScript(synopCode: string): Promise<any> {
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

  //Proccess Synop Code from Python Script
  private async processResult(result: any): Promise<any> {
    const stationList = await this.stationService.getStationNoList();
    const stationNoList = stationList.map((s: Station) => s.station_no);
    // console.log(' IN AVALIAST ', result.station_id, '\n'); // Debugging log
    const stationId = Number(result.station_id.value);
    // console.log(' IN DOVOMIE ', stationId); // Debugging log

    if (!stationNoList.includes(stationId)) {
      console.warn(
        `[decodeSynop] Skipped station_id ${stationId} - not in station list.`,
      );
      return null;
    }

    const stationColumnsToMerge = [
      'station_name',
      'station_name_farsi',
      'is_center',
      'geom',
    ];

    const stationData = await this.stationRepository.findOne({
      where: { station_no: stationId },
      select: stationColumnsToMerge.reduce(
        (acc, key) => {
          acc[key] = true;
          return acc;
        },
        {} as Record<string, boolean>,
      ),
    });

    if (!stationData) {
      console.warn(
        `[decodeSynop] Station data not found for station_id ${stationId}`,
      );
      return null;
    }

    // Merge station data into the result

    return {
      ...stationData,
      ...result,
    };
  }
  // Convert Data to Valid Synop Entity data
  convertDataToEntity(data: any): Synop {
    return {
      station_id: parseInt(data.station_id.value), // فرض کردیم station_id همیشه عددی میشه
      station_name: data.station_name,
      station_name_farsi: data.station_name_farsi,
      is_center: data.is_center,
      geom: data.geom, // اگر geom نیاز به پردازش داشت میتونی اینجا تبدیل کنی
      station_type: data.station_type.value,
      timestamp: new Date(
        `${2025}-${8}-${data.obs_time.day.value} ${data.obs_time.hour.value}:00:00`,
      ),
      lowest_cloud_base_min: data.lowest_cloud_base.min,
      lowest_cloud_base_max: data.lowest_cloud_base.max,
      lowest_cloud_base_quantifier: data.lowest_cloud_base.quantifier,
      lowest_cloud_base_code: data.lowest_cloud_base._code,
      visibility: data.visibility?.value || null,
      cloud_cover: data.cloud_cover?.value || null,
      surface_wind_direction: data.surface_wind?.direction?.value || null,
      surface_wind_speed: data.surface_wind?.speed?.value || null,
      temperature: data.air_temperature?.value || null,
      dewpoint_temperature: data.dewpoint_temperature?.value || null,
      station_pressure: data.station_pressure?.value || null,
      sea_level_pressure: data.sea_level_pressure?.value || null,
      pressure_tendency_value: data.pressure_tendency?.tendency?.value || null,
      pressure_change: data.pressure_tendency?.change?.value || null,
      maximum_temperature: data.maximum_temperature?.value || null,
      minimum_temperature: data.minimum_temperature?.value || null,
      precipitation_24h_amount: data.precipitation_24h?.amount?.value || null,
      precipitation_24h_time_before_obs:
        data.precipitation_24h?.time_before_obs?.value || null,
    };
  }

  // Calling two methods : decoding and processing + Merg with station data
  async decodeSynop(synopCode: string): Promise<any> {
    if (!synopCode || synopCode === 'undefined') {
      return Promise.reject(
        'synopCode is required and must be a valid string.',
      );
    }

    try {
      const pythonResult = await this.runPythonScript(synopCode);
      const processedResult = await this.processResult(pythonResult);
      const validResult = this.convertDataToEntity(processedResult);
      // console.log('DATA HAYE NAHAEE', validResult); // Debugging log
      // console.log(' KHOROJIE MERGE SHODE : ', processedResult); // Debugging log
      return validResult;
    } catch (err) {
      return Promise.reject(err);
    }
  }

  // Make synop code readable for other functions
  async extractSynopCodesFromFile() {
    const allContent = await this.fileReaderService.getLatestFileData();
    const synopCodes = allContent
      .split('\n') // \r\t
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

  /* Using "decodeMultipleSynopCodes" method to 
  decode latest data in local "Havabin" file */
  async decodeLatestSynopFile(): Promise<any[]> {
    const synopCodes = await this.extractSynopCodesFromFile();

    if (!synopCodes || synopCodes.length === 0) {
      console.warn('[SynopService] No synop codes found in latest file.');
      return [];
    }

    const decoded = await this.decodeMultipleSynopCodes(synopCodes);

    return decoded;
  }

  // Save Data On DB
  async saveOnDatabase() {
    const synopData = await this.decodeLatestSynopFile();
    if (!synopData || synopData.length === 0) {
      console.warn('[SynopService] No synop codes found in latest file.');
      return;
    }

    const validData = synopData.filter((item) => item !== null);

    if (validData.length === 0) {
      console.warn('[SynopService] No valid synop records to save.');
      return;
    }

    await this.synopRepository.save(validData);
    console.log(
      `[SynopService] Saved ${validData.length} synop record(s) to database.`,
    );
  }
}
