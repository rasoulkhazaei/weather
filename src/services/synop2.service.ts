import {
  BadRequestException,
  OnModuleInit,
  Injectable,
  NotFoundException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { exec, spawn } from 'child_process';
import * as path from 'path';
import { Synop2 } from '../entities/synop2.entity';
import { Repository } from 'typeorm';
import { FileReader2Service } from './file-reader2.service';
import { Station } from '../entities/station.entity';
import { StationService } from './station.service';
import { SynopLog2 } from 'src/entities/synop.log2.entity';
import { Metar } from 'src/entities/metar.entity';
import { MetarLog } from 'src/entities/metar-log.entity';
import { PressureTendency } from 'src/entities/pressure-tendency.entity';

@Injectable()
export class Synop2Service {
  constructor(
    @InjectRepository(Synop2)
    private readonly synop2Repository: Repository<Synop2>,
    @InjectRepository(SynopLog2)
    private readonly synopLog2Repository: Repository<SynopLog2>,
    @InjectRepository(Station)
    private readonly stationRepository: Repository<Station>,
    @InjectRepository(Metar)
    private readonly metarRepository: Repository<Metar>,
    @InjectRepository(MetarLog)
    private metarLogRepository: Repository<MetarLog>,
    @InjectRepository(PressureTendency)
    private readonly pressureTendencyRepository: Repository<PressureTendency>,
    @Inject(forwardRef(() => FileReader2Service))
    private readonly fileReader2Service: FileReader2Service,
    private readonly stationService: StationService,
  ) {}

  async onModuleInit() {
    await new Promise<void>((resolve, reject) => {
      exec('pip install pymetdecoder', (err, stdout, stderr) => {
        if (err) {
          console.error('Failed to install Python package:', stderr);
          return reject(err);
        }
        console.log('Python package installed:', stdout);
        resolve();
      });
    });
    // pressure_tendency دیتا از جدول اصلی استفاده میکنه - نیازی به seed مجدد نیست
  }

  // 1 - All Latest (Realtime) Data from synop2
  async latestSynop2Data(): Promise<any[]> {
    return await this.synop2Repository.query(`
      SELECT 
        *,
        encode(ST_AsBinary(geom), 'hex') as geom
      FROM synop2
    `);
  }

  // 2 - Get Latest (Realtime) Data by station_no from synop2
  async findSingleSynop2DataByStationId(stationId: number): Promise<Synop2[]> {
    const data = await this.synop2Repository.find({
      where: { station_id: stationId },
    });

    if (!data.length) {
      throw new NotFoundException(
        'داده‌ای با این شماره ایستگاه در synop2 یافت نشد!',
      );
    }

    return data;
  }

  // 3 - Get log(historic) Data By station ID from synop_log2
  async getLog2DataByStationId(stationId: number) {
    const data = await this.synopLog2Repository.find({
      where: { station_id: stationId },
    });
    if (!data.length) {
      throw new NotFoundException(
        'داده‌ای با این شماره ایستگاه در synop_log2 یافت نشد!',
      );
    }
    return data;
  }

  // 4 - Get synop2 Column List
  async getAllSynop2ColumnsList(): Promise<string[]> {
    const metadata = this.synop2Repository.metadata;
    return metadata.columns.map((column) => column.propertyName);
  }

  // 5 - Get synop-log2 Column List
  async getAllSynopLog2ColumnsList(): Promise<string[]> {
    const metadata = this.synopLog2Repository.metadata;
    return metadata.columns.map((column) => column.propertyName);
  }

  // Python Script to Decode Synop Code (استفاده از همون اسکریپت قبلی)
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
          const raw_code = synopCode;
          const resultWithCode = {
            ...result,
            raw_code,
          };
          resolve(resultWithCode);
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
    const stationId = Number(result.station_id.value);

    if (!stationNoList.includes(stationId)) {
      console.warn(
        `[decodeSynop2] Skipped station_id ${stationId} - not in station list.`,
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
        `[decodeSynop2] Station data not found for station_id ${stationId}`,
      );
      return null;
    }

    return {
      ...stationData,
      ...result,
      raw_text,
    };
  }

  // Convert Data to Valid Synop2 Entity data
  convertDataToEntity(data: any): Synop2 {
    const getCloudBaseHeight = (value: number) => {
      switch (value) {
        case 0:
          return '0: 0-50 متر';
        case 1:
          return '1: 50-100 متر';
        case 2:
          return '2: 100-200 متر';
        case 3:
          return '3: 200-300 متر';
        case 4:
          return '4: 300-600 متر';
        case 5:
          return '5: 600-1000 متر';
        case 6:
          return '6: 1000-1500 متر';
        case 7:
          return '7: 1500-2000 متر';
        case 8:
          return '8: 2000-2500 متر';
        case 9:
          return '9: 2500 متر یا بیشتر یا هیچ ابر پایین وجود ندارد';
        default:
          return 'مقدار نامشخص';
      }
    };

    const getCloudCoverDescription = (value: string) => {
      switch (value) {
        case 'FEW':
          return 'Few clouds: 1/8 to 2/8 cloud cover';
        case 'SCT':
          return 'Scattered clouds: 3/8 to 4/8 cloud cover';
        case 'BKN':
          return 'Broken clouds: 5/8 to 7/8 cloud cover';
        case 'OVC':
          return 'Overcast: 8/8 cloud cover';
        default:
          return 'مقدار نامشخص';
      }
    };

    return {
      station_id: parseInt(data.station_id.value),
      station_name: data.station_name,
      station_name_farsi: data.station_name_farsi,
      is_center: data.is_center,
      geom: data.geom,
      station_type: data.station_type.value,
      timestamp: new Date(
        `${2025}-${8}-${data.obs_time.day.value} ${data.obs_time.hour.value}:00:00`,
      ),
      lowest_cloud_base_min: data.lowest_cloud_base.min,
      lowest_cloud_base_max: data.lowest_cloud_base.max,
      lowest_cloud_base_code: getCloudBaseHeight(data.lowest_cloud_base._code),
      visibility: data.visibility?.value || null,
      cloud_cover: getCloudCoverDescription(data.cloud_cover?.value || ''),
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
      raw_code: data.raw_code,
      raw_text: data.raw_text,
    };
  }

  // Calling two methods : decoding and processing + Merge with station data
  async decodeSynop(synopCode: string): Promise<any> {
    if (!synopCode || synopCode === 'undefined') {
      return Promise.reject(
        'synopCode is required and must be a valid string.',
      );
    }

    try {
      const pythonResult = await this.runPythonScript(synopCode);
      const processedResult = await this.processResult(pythonResult);

      if (!processedResult) {
        console.warn(
          `[decodeSynop2] No valid processed result for synop code.`,
        );
        return null;
      }

      const validResult = this.convertDataToEntity(processedResult);
      return validResult;
    } catch (err) {
      return Promise.reject(err);
    }
  }

  // Make synop code readable for other functions
  async extractSynopCodesFromFile() {
    const allContent = await this.fileReader2Service.getLatestFileData();
    const synopCodes = allContent
      .split('\n')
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
  decode latest data in "Havabin2" file */
  async decodeLatestSynopFile(): Promise<any[]> {
    const synopCodes = await this.extractSynopCodesFromFile();

    if (!synopCodes || synopCodes.length === 0) {
      console.warn('[Synop2Service] No synop codes found in latest file.');
      return [];
    }

    const decoded = await this.decodeMultipleSynopCodes(synopCodes);
    return decoded;
  }

  // Convert Synop2 Data to Metar (استفاده از همون جدول Metar)
  async convertAndSaveToMetar(synopData: Synop2): Promise<void> {
    const stationNo = synopData.station_id;

    const stationData = await this.stationRepository.findOneBy({
      station_no: stationNo,
    });

    if (!stationData) {
      throw new Error(`Station not found for station_no: ${stationNo}`);
    }

    const stationID = stationData.station_id;

    const dataToSave = {
      stationId: stationID,
      reportTime: synopData.timestamp,
      clouds: {
        lowestCloudBaseMin: synopData.lowest_cloud_base_min,
        lowestCloudBaseMax: synopData.lowest_cloud_base_max,
        lowestCloudBaseCode: synopData.lowest_cloud_base_code,
      },
      isCenter: synopData.is_center,
      stationNameFarsi: synopData.station_name_farsi,
      geom: synopData.geom,
      temperature: synopData.temperature,
      dewPoint: synopData.dewpoint_temperature,
      windDirection: synopData.surface_wind_direction,
      windSpeed: synopData.surface_wind_speed,
      visibility: synopData.visibility,
      pressure: synopData.station_pressure,
      rawText: synopData.raw_text,
    };

    const existingMetar = await this.metarRepository.findOneBy({
      stationId: stationID,
      reportTime: synopData.timestamp,
    });

    if (existingMetar) {
      this.metarRepository.merge(existingMetar, dataToSave);
      await this.metarRepository.save(existingMetar);
      console.log('Synop2 data updated in Metar');
    } else {
      const metarEntity = this.metarRepository.create(dataToSave);
      await this.metarRepository.save(metarEntity);
      console.log('Synop2 data saved to Metar');
    }

    const metarLogEntity = this.metarLogRepository.create(dataToSave);
    await this.metarLogRepository.save(metarLogEntity);
    console.log('Synop2 data saved to MetarLog');
  }

  // Save Converted Data To DB : metar table
  async saveSynop2Data(synopData: Synop2): Promise<void> {
    await this.synop2Repository.save(synopData);
    await this.convertAndSaveToMetar(synopData);
  }

  // Save Data On DB : synop2 and synop_log2 tables
  async saveOnDatabase() {
    const synopData = await this.decodeLatestSynopFile();
    if (!synopData || synopData.length === 0) {
      console.warn('[Synop2Service] No synop codes found in latest file.');
      return;
    }

    const validData = synopData.filter((item) => item !== null);

    if (validData.length === 0) {
      console.warn('[Synop2Service] No valid synop records to save.');
      return;
    }

    await this.synop2Repository.save(validData);
    console.log(
      `[Synop2Service] Saved ${validData.length} synop2 record(s) to database.`,
    );

    for (const data of validData) {
      await this.convertAndSaveToMetar(data);
    }

    const synopLog2Data = validData.map((data) => {
      return {
        ...data,
        log_id: undefined,
      };
    });

    await this.synopLog2Repository.save(synopLog2Data);
    console.log(
      `[Synop2Service] Saved ${synopLog2Data.length} synop_log2 record(s) to database.`,
    );
  }

  // 8 - Single synop code from POST method
  async saveSingleSynopCode(synopCode: string): Promise<{ message: string }> {
    const decodedData = await this.decodeSynop(synopCode);
    if (!decodedData) {
      throw new BadRequestException('کد سینوپ معتبر نیست یا پردازش نشد.');
    }

    const stationIdFromNewData = decodedData['station_id'];
    const newTimeData = decodedData['timestamp'];

    const latestTimeData = await this.synop2Repository.findOne({
      select: ['timestamp'],
      where: { station_id: stationIdFromNewData },
    });

    if (latestTimeData && newTimeData < latestTimeData.timestamp) {
      const logData = { ...decodedData, log_id: undefined };
      await this.synopLog2Repository.save(logData);
      throw new BadRequestException('داده بروز نیست');
    }

    await this.synop2Repository.save(decodedData);
    await this.convertAndSaveToMetar(decodedData);

    return { message: 'کد سینوپ با موفقیت در synop2 ذخیره شد.' };
  }
}
