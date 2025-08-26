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
import { Synop } from '../entities/synop.entity';
import { Repository } from 'typeorm';
import { FileReaderService } from './file-reader.service';
import { Station } from '../entities/station.entity';
import { StationService } from './station.service';
import { SynopLog } from 'src/entities/synop.log.entity';
import { timestamp } from 'rxjs';
import { Metar } from 'src/entities/metar.entity';
import { MetarLog } from 'src/entities/metar-log.entity';
import { PressureTendency } from 'src/entities/pressure-tendency.entity';

// For more Readablity , Numbers added for each method (also in controller file)
// endpoint's methods are here: 1,2,3,4,5,8 (6 and 7 are in SynopQueryService file )
@Injectable()
export class SynopService {
  constructor(
    @InjectRepository(Synop)
    private readonly synopRepository: Repository<Synop>,
    @InjectRepository(SynopLog)
    private readonly synopLogRepository: Repository<SynopLog>,
    @InjectRepository(Station)
    private readonly stationRepository: Repository<Station>,
    @InjectRepository(Metar)
    private readonly metarRepository: Repository<Metar>,
    @InjectRepository(MetarLog)
    private metarLogRepository: Repository<MetarLog>,
    @InjectRepository(PressureTendency)
    private readonly pressureTendencyRepository: Repository<PressureTendency>,
    @Inject(forwardRef(() => FileReaderService))
    private readonly fileReaderService: FileReaderService,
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
    // seed داده‌های pressure_tendency
    await this.seedPressureTendency();
  }

  private async seedPressureTendency() {
    const data = [
      {
        code: 0,
        description:
          'فشار ابتدا زیاد شده و سپس ثابت مانده است ولی فشار در حالت فعلی کمی بیش از فشار سه ساعت قبل است',
      },
      {
        code: 1,
        description:
          'فشار ابتدا زیاد شده و بعد ثابت مانده و یا به آرامی افزایش یافته است',
      },
      {
        code: 2,
        description: 'فشار هوا بطور یکنواخت یا با نوسان افزایش داشته است',
      },
      {
        code: 3,
        description:
          'فشار ابتدا کم شده و سپس اضافه شده یا ابتدا ثابت بوده و سپس اضافه شده است و یا ابتدا بطور مختصر اضافه و سپس بطور قابل ملاحظه افزایش یافته است',
      },
      { code: 4, description: 'فشار جو با سه ساعت قبل برابر است' },
      {
        code: 5,
        description:
          'فشار ابتدا کاهش و سپس افزایش یافته است. فشار در نهایت کمتر از سه ساعت قبل است',
      },
      {
        code: 6,
        description:
          'فشار ابتدا کاهش و سپس ثابت مانده یا ابتدا کاهش قابل ملاحظه ای کم و سپس بطور مختصر کاهش بیشتری',
      },
      { code: 7, description: 'فشار بطور منظم یا با نوسان کاهش یافته است' },
      {
        code: 8,
        description:
          'فشار ابتدا افزایش و سپس کاهش یافته است یا ابتدا ثابت مانده و سپس کم شده است و یا ابتدا بطور مختصر کاهش و سپس بطور قابل ملاحظه ای کاهش یافته است',
      },
    ];

    const count = await this.pressureTendencyRepository.count();
    if (count === 0) {
      await this.pressureTendencyRepository.save(
        this.pressureTendencyRepository.create(data),
      );
      console.log('PressureTendency table seeded successfully');
    }
  }

  // 1 - All Latest (Realtime) Data
  async latestSynopData(): Promise<any[]> {
    return await this.synopRepository.query(`
    SELECT 
      *,
      encode(ST_AsBinary(geom), 'hex') as geom
    FROM synop
  `);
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
          const raw_code = synopCode;
          const resultWithCode = {
            ...result,
            raw_code,
          };
          // console.log('Python script output:', result); // Uncomment for debugging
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
      lowest_cloud_base_code: getCloudBaseHeight(data.lowest_cloud_base._code), // همینجا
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

    return decoded;
  }

  // Convert Synop Data to Metar
  async convertAndSaveToMetar(synopData: Synop): Promise<void> {
    // station_id(number) from synop to station_id(string) metar based on Station Table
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

    // بررسی وجود رکورد قبلی
    const existingMetar = await this.metarRepository.findOneBy({
      stationId: stationID,
      reportTime: synopData.timestamp,
    });

    if (existingMetar) {
      // آپدیت رکورد موجود
      this.metarRepository.merge(existingMetar, dataToSave);
      await this.metarRepository.save(existingMetar);
      console.log('Synop data updated in Metar');
    } else {
      // ایجاد رکورد جدید
      const metarEntity = this.metarRepository.create(dataToSave);
      await this.metarRepository.save(metarEntity);
      console.log('Synop data saved to Metar');
    }
    const metarLogEntity = this.metarLogRepository.create(dataToSave);
    await this.metarRepository.save(metarLogEntity);
    console.log('Synop data saved to Metar');
  }

  // Save Converted Data To DB : metar table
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

    for (const data of validData) {
      await this.convertAndSaveToMetar(data);
    }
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

  // 8 - Single synop code from POST method
  async saveSingleSynopCode(synopCode: string): Promise<{ message: string }> {
    const decodedData = await this.decodeSynop(synopCode);
    if (!decodedData) {
      throw new BadRequestException('کد سینوپ معتبر نیست یا پردازش نشد.');
    }

    const stationIdFromNewData = decodedData['station_id'];
    const newTimeData = decodedData['timestamp'];

    const latestTimeData = await this.synopRepository.findOne({
      select: ['timestamp'],
      where: { station_id: stationIdFromNewData },
    });
    if (latestTimeData && newTimeData < latestTimeData.timestamp) {
      // no matter data is update or not and save on synop-log table
      const logData = { ...decodedData, log_id: undefined };
      await this.synopLogRepository.save(logData);
      throw new BadRequestException('داده بروز نیست');
    }

    await this.synopRepository.save(decodedData);
    await this.convertAndSaveToMetar(decodedData);

    return { message: 'کد سینوپ با موفقیت ذخیره شد.' };
  }
}
