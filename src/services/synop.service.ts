import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { spawn } from 'child_process';
import * as path from 'path';
import { Synop } from '../entities/synop.entity';
import { Repository } from 'typeorm';
import { FileReaderService } from './file-reader.service';
import { Station } from '../entities/station.entity';
import { StationService } from './station.service';
import { SynopLog } from 'src/entities/synop.log.entity';
import { MetarFromSynop } from 'src/entities/metar.from.synop.entity';

// For more Readablity , Numbers added for each method (also in controller file)
@Injectable()
export class SynopService {
  constructor(
    @InjectRepository(Synop)
    private readonly synopRepository: Repository<Synop>,
    @InjectRepository(SynopLog)
    private readonly synopLogRepository: Repository<SynopLog>,
    @InjectRepository(Station)
    private readonly stationRepository: Repository<Station>,
    @InjectRepository(MetarFromSynop) // این رو اضافه کن
    private readonly metarFromSynopRepository: Repository<MetarFromSynop>,

    private readonly fileReaderService: FileReaderService,
    private readonly stationService: StationService,
  ) {}
  // 1 - All Latest (Realtime) Data
  async latestSynopData(): Promise<Synop[]> {
    return await this.synopRepository.find();
  }

  // 2 - Get Latest (Realtime) Data by station_no (Real Time Data)
  async findSingleSynopDataByStationId(stationId: number): Promise<Synop[]> {
    const data = await this.synopRepository.find({
      where: { station_id: stationId },
    });

    if (!data.length) {
      throw new NotFoundException('داده‌ای با این شماره ایستگاه یافت نشد!');
    }

    return data;
  }
  // 3 - Get log(historic) Data By station ID
  async getLogDataByStationId(stationId: number) {
    const data = await this.synopLogRepository.find({
      where: { station_id: stationId },
    });
    if (!data.length) {
      throw new NotFoundException('داده‌ای با این شماره ایستگاه یافت نشد!');
    }
    return data;
  }

  // 4 - Get synop Column List (same as a lookup table)
  async getAllSynopColumnsList(): Promise<string[]> {
    const metadata = this.synopRepository.metadata;
    return metadata.columns.map((column) => column.propertyName);
  }

  // 5 - Get synop-log Column List (same as a lookup table)
  async getAllSynopLogColumnsList(): Promise<string[]> {
    const metadata = this.synopLogRepository.metadata;
    return metadata.columns.map((column) => column.propertyName);
  }

  // // Get Column(s) Data by Column Name(s)
  // async getColumnDataByName(columnNames: string[]): Promise<any[]> {
  //   if (!columnNames || columnNames.length === 0) {
  //     throw new NotFoundException(`نام ستون‌ مشخص نشده است!`);
  //   }

  //   const columns = await this.getAllSynopColumnsList();
  //   const invalidColumns = columnNames.filter(
  //     (name) => !columns.includes(name),
  //   );

  //   if (invalidColumns.length > 0) {
  //     throw new NotFoundException(
  //       `ستون‌های نامعتبر: ${invalidColumns.join(', ')}`,
  //     );
  //   }

  //   // Convert array of column names to an object with boolean values
  //   const selectObject = columnNames.reduce(
  //     (acc, columnName) => {
  //       acc[columnName] = true;
  //       return acc;
  //     },
  //     {} as Record<string, boolean>,
  //   );

  //   return this.synopRepository.find({
  //     select: selectObject,
  //   });
  // }
  // Single synop code from POST method
  async saveSingleSynopCode(synopCode: string, saveToDb: boolean = true): Promise<any> {
    const decodedData = await this.decodeSynop(synopCode);
    // console.log(`INJA LOG : ${decodedData}`); // DEBUG LOG
    if (!decodedData) {
      throw new BadRequestException('کد سینوپ معتبر نیست یا پردازش نشد.');
    }

    if (saveToDb) {
      // به صورت خودکار جایگزین رکورد قبلی در جدول synop می‌شود
      await this.synopRepository.save(decodedData);

      // ذخیره در جدول metar-from-synop
      await this.convertAndSaveToMetar(decodedData);

      // ذخیره در جدول synop_log بدون حذف قبلی
      const logData = { ...decodedData, log_id: undefined };
      await this.synopLogRepository.save(logData);
    }
    
    return decodedData;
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
    const raw_text = JSON.stringify(result);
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
      raw_text,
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
      raw_text: data.raw_text,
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
      // console.log(' KHOROJIE MERGE SHODE : ', processedResult); // Debugging log
      if (!processedResult) {
        console.warn(`[decodeSynop] No valid processed result for synop code.`);
        return null;
      }

      const validResult = this.convertDataToEntity(processedResult);
      // console.log('DATA HAYE NAHAEE', validResult); // Debugging log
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

    // Get station data for all decoded synops
    const stationIds = decoded.filter((d) => d).map((d) => d.station_id);
    const stations = await this.stationRepository.find({
      where: stationIds.map((id) => ({ station_no: id })),
    });

    // Map station names to decoded data
    const decodedWithStationInfo = decoded
      .map((item) => {
        if (!item) return null;
        const station = stations.find((s) => s.station_no === item.station_id);
        if (!station) {
          console.warn(
            `[SynopService] No station found for ID ${item.station_id}`,
          );
          return null;
        }
        return {
          ...item,
          station_name: station.station_name || 'Unknown Station',
          station_name_farsi: station.station_name_farsi || 'ایستگاه ناشناخته',
          is_center: station.is_center || false,
        };
      })
      .filter((item) => item !== null);

    return decodedWithStationInfo;
  }

  // Convert Synop Data to Metar
  async convertAndSaveToMetar(synopData: Synop): Promise<void> {
    const dataToSave = {
      stationId: synopData.station_id.toString(),
      geom: synopData.geom,
      reportTime: synopData.timestamp,
      temperatureC: synopData.temperature,
      dewPointC: synopData.dewpoint_temperature,
      windDirection: synopData.surface_wind_direction,
      windSpeedKts: synopData.surface_wind_speed,
      visibilityMeters: synopData.visibility,
      barometerKpa: synopData.station_pressure,
    };

    const metarEntity = this.metarFromSynopRepository.create(dataToSave);
    await this.metarFromSynopRepository.save(metarEntity);
    console.log('Data saved to MetarFromSynop:');
  }

  // Save Converted Data To DB : metar-from-synop table
  async saveSynopData(synopData: Synop): Promise<void> {
    await this.synopRepository.save(synopData);
    await this.convertAndSaveToMetar(synopData);
  }

  // Save Data On DB : synop table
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

    await this.saveSynopData(validData[0]);

    const synopLogData = validData.map((data) => {
      return {
        ...data,
        log_id: undefined,
      };
    });
    await this.synopLogRepository.save(synopLogData);
    console.log(
      `[SynopService] Saved ${synopLogData.length} synop log record(s) to database.`,
    );
  }
}
