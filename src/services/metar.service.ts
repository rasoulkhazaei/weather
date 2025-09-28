import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Metar } from '../entities/metar.entity';
import { MetarLog } from '../entities/metar-log.entity';
import { Station } from '../entities/station.entity';
import { Repository, Between, ILike } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';
import { IMetar, parseMetar as parseMetarString } from 'metar-taf-parser';
import { Cron, CronExpression } from '@nestjs/schedule';
import { FindOptionsWhere } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { ReportLogService } from '../common/services/report-log.service';
import { ValidationWindowService } from '../common/services/validation-window.service';

interface CloudData {
  type: string;
  height: number;
}

@Injectable()
export class MetarService {
  private tafReports: Map<string, { timestamp: number; content: string }[]> =
    new Map();
  private lastProcessedFiles: Set<string> = new Set();
  constructor(
    @InjectRepository(Metar)
    private metarRepository: Repository<Metar>,
    @InjectRepository(MetarLog)
    private metarLogRepository: Repository<MetarLog>,
    @InjectRepository(Station)
    private stationRepository: Repository<Station>,
    private readonly configService: ConfigService,
    private readonly reportLogService: ReportLogService,
    private readonly validationWindowService: ValidationWindowService,
  ) {
    // Start the initial parsing
    this.parseAndSaveAllMetars();
  }

  @Cron(CronExpression.EVERY_10_MINUTES)
  async checkForNewMetars() {
    console.log('Checking for new METAR files...');
    const metarsFolderPath = path.resolve(process.cwd(), 'havabin/met');
    const metarFiles = fs
      .readdirSync(metarsFolderPath)
      .filter((file) => /^\d+$/.test(file));

    const newFiles = metarFiles.filter(
      (file) => !this.lastProcessedFiles.has(file),
    );

    if (newFiles.length > 0) {
      console.log(`Found ${newFiles.length} new METAR files to process`);
      await this.parseAndSaveAllMetars();
      newFiles.forEach((file) => this.lastProcessedFiles.add(file));
    } else {
      console.log('No new METAR files found');
    }
  }

  @Cron(CronExpression.EVERY_HOUR)
  async cleanupOldMetars() {
    console.log('Cleaning up old METARs...');
    await this.archiveOldMetarsForAllStations();
  }

  private async loadTafReports(): Promise<void> {
    const tafFolderPath = path.resolve(process.cwd(), 'havabin/taf');
    const tafFiles = fs
      .readdirSync(tafFolderPath)
      .filter((file) => /^\d+$/.test(file));

    for (const fileName of tafFiles) {
      try {
        const filePath = path.join(tafFolderPath, fileName);
        const content = fs.readFileSync(filePath, 'utf-8');
        const tafReports = content
          .split(/\r?\n/)
          .reduce((acc: string[], line: string) => {
            if (line.startsWith('TAF')) {
              acc.push(line);
            } else if (acc.length > 0 && line.trim()) {
              acc[acc.length - 1] += '\n' + line;
            }
            return acc;
          }, []);

        // Parse the file name timestamp (YYMMDDHH format)
        const year = 2000 + parseInt(fileName.substring(0, 2));
        const month = parseInt(fileName.substring(2, 4)) - 1; // JavaScript months are 0-based
        const day = parseInt(fileName.substring(4, 6));
        const hour = parseInt(fileName.substring(6, 8));
        const fileTimestamp =
          new Date(Date.UTC(year, month, day, hour)).getTime() / 1000;

        for (const report of tafReports) {
          const parts = report.split(' ');
          if (parts.length >= 2) {
            const stationId = parts[1];

            if (!this.tafReports.has(stationId)) {
              this.tafReports.set(stationId, []);
            }
            this.tafReports
              .get(stationId)
              ?.push({ timestamp: fileTimestamp, content: report });
          }
        }
      } catch (error) {
        console.error(`Error processing TAF file ${fileName}:`, error);
      }
    }
  }

  private findClosestTaf(
    stationId: string,
    metarTimestamp: number,
  ): string | null {
    const stationTafs = this.tafReports.get(stationId);
    if (!stationTafs?.length) return null;

    // Sort TAFs by how close they are to the METAR timestamp
    const sortedTafs = [...stationTafs].sort((a, b) => {
      const diffA = Math.abs(a.timestamp - metarTimestamp);
      const diffB = Math.abs(b.timestamp - metarTimestamp);
      return diffA - diffB;
    });

    const closestTaf = sortedTafs[0];
    // Only return TAF if it's within 6 hours (21600000 milliseconds) of the METAR
    return Math.abs(closestTaf.timestamp - metarTimestamp) <= 21600
      ? closestTaf.content
      : null;
  }

  async parseAndSaveAllMetars(): Promise<Metar[]> {
    const metarsFolderPath = path.resolve(process.cwd(), 'havabin/met');
    const metarFiles = fs
      .readdirSync(metarsFolderPath)
      .filter((file) => /^\d+$/.test(file));
    const parsedMetars: Metar[] = [];

    await this.loadTafReports();

    // Centralized validation config
    const {
      validCheck,
      validationTimeSeconds: validationTime,
      thresholdTimeSeconds: thresholdTime,
    } = this.validationWindowService.getConfigFor('metar');
    const now = Date.now();
    const skipLogPath = path.resolve(metarsFolderPath, 'skipped.log');
    console.log(
      '[DEBUG] METAR_VALID_CHECK:',
      validCheck,
      'METAR_VALIDATION_TIME:',
      validationTime,
      'now:',
      new Date(now).toISOString(),
    );
    fs.appendFileSync(
      skipLogPath,
      `[${new Date().toISOString()}] [DEBUG] METAR_VALID_CHECK: ${validCheck}, METAR_VALIDATION_TIME: ${validationTime}, now: ${new Date(now).toISOString()}\n`,
    );

    for (const fileName of metarFiles) {
      try {
        const filePath = path.join(metarsFolderPath, fileName);
        const data = fs.readFileSync(filePath, 'utf-8');
        const metarLines = data
          .split(/\r?\n/)
          .filter((line) => line.startsWith('METAR'));

        for (const line of metarLines) {
          try {
            // Parse the file name timestamp (YYMMDDHH format)
            const year = 2000 + parseInt(fileName.substring(0, 2));
            const month = parseInt(fileName.substring(2, 4)) - 1; // JavaScript months are 0-based

            // Extract the minute from the METAR message
            const timestampMatch = line.match(/(\d{6})Z/);
            if (!timestampMatch) continue;

            const timestampStr = timestampMatch[1];
            const metarDay = parseInt(timestampStr.substring(0, 2));
            const metarHour = parseInt(timestampStr.substring(2, 4));
            const metarMinute = parseInt(timestampStr.substring(4, 6));

            // Create the report date using the file timestamp for year/month and METAR for day/hour/minute
            const reportDate = new Date(
              Date.UTC(year, month, metarDay, metarHour, metarMinute),
            );

            const diffSeconds = Math.abs(now - reportDate.getTime()) / 1000;
            fs.appendFileSync(
              skipLogPath,
              `[${new Date().toISOString()}] [DEBUG] file: ${fileName}, reportTime: ${reportDate.toISOString()}, now: ${new Date(now).toISOString()}, diffSeconds: ${diffSeconds}\n`,
            );
            if (validCheck) {
              if (
                !this.validationWindowService.shouldAccept(
                  'metar',
                  reportDate,
                  now,
                )
              ) {
                // Log to skipped.log instead of terminal
                fs.appendFileSync(
                  skipLogPath,
                  `[${new Date().toISOString()}] [SKIP] METAR outside validation window: ${fileName}, reportTime ${reportDate.toISOString()}, reason: outside validation window (${validationTime}s)\n`,
                );
                continue;
              } else {
                fs.appendFileSync(
                  skipLogPath,
                  `[${new Date().toISOString()}] [SAVE] METAR within validation window: ${fileName}, reportTime: ${reportDate.toISOString()}\n`,
                );
              }
            } else {
              fs.appendFileSync(
                skipLogPath,
                `[${new Date().toISOString()}] [SAVE] (validCheck=false) Saving METAR: ${fileName}, reportTime: ${reportDate.toISOString()}\n`,
              );
            }

            const metarData = await this.parseMetarLine(
              line.trim(),
              reportDate.getTime() / 1000,
            );
            if (!metarData) {
              fs.appendFileSync(
                skipLogPath,
                `[${new Date().toISOString()}] [SKIP] parseMetarLine returned undefined for line: ${line}\n`,
              );
            }
            if (metarData) {
              metarData.tafor =
                this.findClosestTaf(
                  metarData.stationId,
                  reportDate.getTime() / 1000,
                ) || 'NO DATA';
              fs.appendFileSync(
                skipLogPath,
                `[${new Date().toISOString()}] [SAVE] Attempting to save METAR: ${JSON.stringify(metarData)}\n`,
              );
              try {
                // Save to METAR table, then archive older entries for this station to metar_log
                const savedMetar = await this.metarRepository.save(metarData);
                // Move older METARs of this station to metar_log and keep only the latest
                await this.archiveOldMetarsForStation(
                  savedMetar.stationId,
                  savedMetar.id,
                );
                // Log to report_log
                await this.reportLogService.log({
                  type: 'metar',
                  stationId: savedMetar.stationId,
                  reportTime: savedMetar.reportTime,
                  rawText: savedMetar.rawText,
                  jsonData: savedMetar as any,
                  source: 'parse',
                });
                parsedMetars.push(savedMetar);
                fs.appendFileSync(
                  skipLogPath,
                  `[${new Date().toISOString()}] [SAVE] Success: ${savedMetar.id}\n`,
                );
              } catch (err) {
                fs.appendFileSync(
                  skipLogPath,
                  `[${new Date().toISOString()}] [ERROR] Failed to save METAR: ${err} ${JSON.stringify(metarData)}\n`,
                );
              }
            }
          } catch (error) {
            fs.appendFileSync(
              skipLogPath,
              `[${new Date().toISOString()}] [ERROR] Error parsing line from file ${fileName}: ${line} ${error}\n`,
            );
          }
        }
      } catch (error) {
        fs.appendFileSync(
          skipLogPath,
          `[${new Date().toISOString()}] [ERROR] Error processing file ${fileName}: ${error}\n`,
        );
      }
    }

    // Threshold logic: set fields to default values for NOT NULL columns, null for nullable columns
    if (validCheck) {
      const allStations = await this.stationRepository.find();
      for (const station of allStations) {
        const stationId = station.station_id;
        const latestMetar = await this.metarRepository.findOne({
          where: { stationId },
          order: { reportTime: 'DESC' },
        });
        if (!latestMetar) {
          // No METAR at all, set to missing immediately and log to file
          const saveObj = {
            stationId: stationId || 'unknown',
            rawText: '',
            reportTime: new Date(),
            phenomenons: '[]',
            clouds: '[]',
            isCenter: false,
            isCAVOK: false,
            stationNameFarsi: 'unknown',
            icon: 'clear-day',
            tafor: 'NO DATA',
            geom: null,
            temperature: null,
            dewpoint: null,
            windDirection: null,
            windSpeed: null,
            windGust: null,
            visibility: null,
            pressure: null,
          };
          await this.metarRepository.save(saveObj);
          const logEntry = `[${new Date().toISOString()}] [METAR] Set all fields to default/null for station ${stationId} due to missing data (no METAR found)\n`;
          fs.appendFileSync(skipLogPath, logEntry);
          continue;
        }
        const reportTimeMs = new Date(latestMetar.reportTime).getTime();
        const timeSinceReport = now - reportTimeMs;
        if (timeSinceReport > (validationTime + thresholdTime) * 1000) {
          const saveObj = {
            stationId: stationId || 'unknown',
            rawText: latestMetar.rawText || '',
            reportTime: new Date(),
            phenomenons: '[]',
            clouds: '[]',
            isCenter: false,
            isCAVOK: false,
            stationNameFarsi: 'unknown',
            icon: 'clear-day',
            tafor: 'NO DATA',
            geom: null,
            temperature: null,
            dewpoint: null,
            windDirection: null,
            windSpeed: null,
            windGust: null,
            visibility: null,
            pressure: null,
          };
          await this.metarRepository.save(saveObj);
          const logEntry = `[${new Date().toISOString()}] [METAR] Set all fields to default/null for station ${stationId} due to missing data (older than validation + threshold)\n`;
          fs.appendFileSync(skipLogPath, logEntry);
        } else if (timeSinceReport > validationTime * 1000) {
          // Waiting for threshold, log to terminal only
          console.log(
            `[METAR] Waiting threshold for station ${stationId} (time since report: ${Math.floor(timeSinceReport / 1000)}s)`,
          );
        }
      }
    }

    return parsedMetars.map((metar) => this.parseJsonColumns(metar));
  }

  public async parseMetarLine(
    line: string,
    timestamp: number,
  ): Promise<Partial<Metar>> {
    try {
      const parsedMetar = parseMetarString(line) as IMetar;
      if (!parsedMetar) return undefined;

      const metar: Partial<Metar> = {
        stationId: parsedMetar.station,
        rawText: line,
        reportTime: new Date(timestamp * 1000),
        phenomenons: '[]',
        clouds: '[]',
        isCenter: false,
        isCAVOK: parsedMetar.cavok || false,
        temperature: parsedMetar.temperature || null,
        dewpoint: parsedMetar.dewPoint === 0 ? 0 : parsedMetar.dewPoint || null,
        windDirection: parsedMetar.wind?.degrees || null,
        windSpeed: parsedMetar.wind?.speed || null,
        windGust: parsedMetar.wind?.gust || null,
        visibility: parsedMetar.visibility?.value || null,
        pressure: parsedMetar.altimeter
          ? parsedMetar.altimeter.value > 1000
            ? parsedMetar.altimeter.value / 33.8639
            : parsedMetar.altimeter.value
          : null,
        tafor: 'NO DATA',
      };

      try {
        const stationData = await this.metarRepository.query(
          `
          SELECT 
            CASE 
              WHEN ST_X(geom) = -999 AND ST_Y(geom) = -999 THEN 'NO DATA'
              ELSE encode(ST_AsEWKB(geom), 'hex')
            END as geom,
            is_center,
            station_name_farsi
          FROM station
          WHERE station_id = $1
        `,
          [metar.stationId],
        );

        if (stationData?.length) {
          metar.geom =
            stationData[0].geom === 'NO DATA' ? null : stationData[0].geom;
          metar.isCenter = Boolean(stationData[0].is_center);
          metar.stationNameFarsi = stationData[0].station_name_farsi;
        } else {
          metar.geom = null;
          metar.isCenter = false;
          metar.stationNameFarsi = 'unknown';
        }
      } catch (error) {
        console.error(
          `Error fetching station data for ${metar.stationId}:`,
          error,
        );
        metar.geom = metar.geom ?? null;
        metar.isCenter = false;
        metar.stationNameFarsi = 'unknown';
      }

      // Parse phenomena first - phenomena icons take precedence
      if (parsedMetar.weatherConditions?.length) {
        const phenomenons = [];
        for (const condition of parsedMetar.weatherConditions) {
          for (const phenomenon of condition.phenomenons) {
            const phenomenonData = await this.metarRepository.query(
              `
              SELECT phid1 as id, description, description_farsi as descriptionFarsi, icon
              FROM phenomenons
              WHERE phid1 = $1
            `,
              [phenomenon],
            );

            if (phenomenonData?.length) {
              phenomenons.push(phenomenonData[0]);
              // Set icon from the first phenomenon found
              metar.icon = phenomenonData[0].icon;
            }
          }
        }
        if (phenomenons.length) {
          metar.phenomenons = JSON.stringify(phenomenons);
        }
      }

      // Only set cloud-based icon if no phenomena icon was set
      if (!metar.icon && parsedMetar.clouds?.length) {
        const cloudData: CloudData[] = parsedMetar.clouds.map((cloud) => ({
          type: cloud.quantity || '',
          height: cloud.height || 0,
        }));
        metar.clouds = JSON.stringify(cloudData);

        // Set icon based on cloud coverage
        const cloudCover = cloudData[0].type;
        if (cloudCover === 'FEW') {
          metar.icon = 'cloudy-1-day';
        } else if (cloudCover === 'SCT') {
          metar.icon = 'cloudy-2-day';
        } else if (cloudCover === 'BKN' || cloudCover === 'OVC') {
          metar.icon = 'cloudy-3-day';
        } else {
          metar.icon = 'clear-day';
        }
      } else if (!metar.icon) {
        metar.clouds = '[]';
        metar.icon = 'clear-day';
      }

      if (parsedMetar.wind) {
        metar.windDirection = parsedMetar.wind.degrees;
        metar.windSpeed = parsedMetar.wind.speed;
      } else if (line.includes('00000KT')) {
        // Handle calm winds explicitly
        metar.windDirection = 0;
        metar.windSpeed = 0;
      } else {
        metar.windDirection = null;
        metar.windSpeed = null;
      }

      // Ensure all NOT NULL fields are set to defaults if missing
      metar.stationId = metar.stationId || 'unknown';
      metar.rawText = metar.rawText || '';
      metar.phenomenons = metar.phenomenons || '[]';
      metar.clouds = metar.clouds || '[]';
      metar.isCenter = metar.isCenter === undefined ? false : metar.isCenter;
      metar.isCAVOK = metar.isCAVOK === undefined ? false : metar.isCAVOK;
      metar.stationNameFarsi = metar.stationNameFarsi || 'unknown';
      metar.icon = metar.icon || 'clear-day';
      metar.tafor = metar.tafor || 'NO DATA';
      metar.geom = metar.geom || null;
      return metar;
    } catch (error) {
      console.error('Error parsing METAR line:', error);
      return undefined;
    }
  }

  private parseJsonColumns(metar: Metar): Metar {
    if (metar.phenomenons && typeof metar.phenomenons === 'string') {
      try {
        metar.phenomenons = JSON.parse(metar.phenomenons);
      } catch {
        metar.phenomenons = '[]';
      }
    }

    if (metar.clouds && typeof metar.clouds === 'string') {
      try {
        metar.clouds = JSON.parse(metar.clouds);
      } catch {
        metar.clouds = '[]';
      }
    }
    return metar;
  }

  private async archiveOldMetarsForStation(
    stationId: string,
    keepId: number,
  ): Promise<void> {
    const { validCheck, validationTimeSeconds } =
      this.validationWindowService.getConfigFor('metar');
    if (!validCheck) return; // Don't archive if validation is disabled

    const now = Date.now();
    const validationTimeMs = validationTimeSeconds * 1000;

    const oldMetars = await this.metarRepository.find({
      where: { stationId },
      order: { reportTime: 'DESC' },
    });

    // Only archive METARs that are outside the validation time window
    const toArchive = oldMetars.filter((m) => {
      const reportTimeMs = new Date(m.reportTime).getTime();
      const diffSeconds = Math.abs(now - reportTimeMs) / 1000;
      return diffSeconds > validationTimeSeconds;
    });

    if (toArchive.length === 0) return;

    const logs: Partial<MetarLog>[] = toArchive.map((m) => ({
      stationId: m.stationId,
      rawText: m.rawText,
      reportTime: m.reportTime,
      phenomenons:
        typeof m.phenomenons === 'string'
          ? m.phenomenons
          : JSON.stringify(m.phenomenons || []),
      clouds:
        typeof m.clouds === 'string'
          ? m.clouds
          : JSON.stringify(m.clouds || []),
      isCenter: m.isCenter,
      isCAVOK: m.isCAVOK,
      stationNameFarsi: m.stationNameFarsi,
      icon: m.icon,
      tafor: m.tafor,
      geom: m.geom,
      temperature: m.temperature ?? null,
      dewpoint: m.dewpoint ?? null,
      windDirection: m.windDirection ?? null,
      windSpeed: m.windSpeed ?? null,
      windGust: m.windGust ?? null,
      visibility: m.visibility ?? null,
      pressure: m.pressure ?? null,
    }));

    await this.metarLogRepository.save(logs);
    const ids = toArchive.map((m) => m.id);
    if (ids.length) {
      await this.metarRepository.delete(ids);
    }
  }

  async archiveOldMetarsForAllStations(): Promise<void> {
    const { validCheck, validationTimeSeconds } =
      this.validationWindowService.getConfigFor('metar');
    if (!validCheck) return; // Don't archive if validation is disabled

    const now = Date.now();

    // Get all stations that have METARs
    const stationsWithMetars = await this.metarRepository
      .createQueryBuilder('metar')
      .select('DISTINCT metar.stationId', 'stationId')
      .getRawMany();

    for (const station of stationsWithMetars) {
      const stationId = station.stationId;

      // Get all METARs for this station
      const stationMetars = await this.metarRepository.find({
        where: { stationId },
        order: { reportTime: 'DESC' },
      });

      // Archive METARs that are outside the validation time window
      const toArchive = stationMetars.filter((m) => {
        const reportTimeMs = new Date(m.reportTime).getTime();
        const diffSeconds = Math.abs(now - reportTimeMs) / 1000;
        return diffSeconds > validationTimeSeconds;
      });

      if (toArchive.length === 0) continue;

      const logs: Partial<MetarLog>[] = toArchive.map((m) => ({
        stationId: m.stationId,
        rawText: m.rawText,
        reportTime: m.reportTime,
        phenomenons:
          typeof m.phenomenons === 'string'
            ? m.phenomenons
            : JSON.stringify(m.phenomenons || []),
        clouds:
          typeof m.clouds === 'string'
            ? m.clouds
            : JSON.stringify(m.clouds || []),
        isCenter: m.isCenter,
        isCAVOK: m.isCAVOK,
        stationNameFarsi: m.stationNameFarsi,
        icon: m.icon,
        tafor: m.tafor,
        geom: m.geom,
        temperature: m.temperature ?? null,
        dewpoint: m.dewpoint ?? null,
        windDirection: m.windDirection ?? null,
        windSpeed: m.windSpeed ?? null,
        windGust: m.windGust ?? null,
        visibility: m.visibility ?? null,
        pressure: m.pressure ?? null,
      }));

      await this.metarLogRepository.save(logs);
      const ids = toArchive.map((m) => m.id);
      if (ids.length) {
        await this.metarRepository.delete(ids);
      }
    }
  }

  async getMetarLog(options: {
    stationId?: string;
    start?: Date;
    end?: Date;
  }): Promise<MetarLog[]> {
    const where: any = {};
    if (options.stationId) where.stationId = options.stationId;
    if (options.start || options.end)
      where.reportTime = Between(
        options.start || new Date(0),
        options.end || new Date(),
      );
    return this.metarLogRepository.find({
      where,
      order: { reportTime: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Metar | undefined> {
    const metar = await this.metarRepository.findOne({ where: { id } });
    return metar ? this.parseJsonColumns(metar) : undefined;
  }

  async getLatestMetarForStation(stationId: string): Promise<Metar | null> {
    const metar = await this.metarRepository.findOne({
      where: { stationId },
      order: { reportTime: 'DESC' },
    });
    return metar ? this.parseJsonColumns(metar) : null;
  }

  async searchMetars(criteria: {
    stationId?: string;
    startDate?: Date;
    endDate?: Date;
    temperatureMin?: number;
    temperatureMax?: number;
    windSpeedMin?: number;
    windSpeedMax?: number;
    visibilityMin?: number;
    visibilityMax?: number;
    pressureMin?: number;
    pressureMax?: number;
    isCAVOK?: boolean;
    phenomenon?: string;
    cloudType?: string;
    geom?: string;
  }): Promise<Metar[]> {
    const where: FindOptionsWhere<Metar> = {};

    if (criteria.stationId) {
      where.stationId = criteria.stationId;
    }

    if (criteria.startDate || criteria.endDate) {
      where.reportTime = Between(
        criteria.startDate || new Date(0),
        criteria.endDate || new Date(),
      );
    }

    if (
      criteria.temperatureMin !== undefined ||
      criteria.temperatureMax !== undefined
    ) {
      where.temperature = Between(
        criteria.temperatureMin ?? -100,
        criteria.temperatureMax ?? 100,
      );
    }

    if (
      criteria.windSpeedMin !== undefined ||
      criteria.windSpeedMax !== undefined
    ) {
      where.windSpeed = Between(
        criteria.windSpeedMin ?? 0,
        criteria.windSpeedMax ?? 1000,
      );
    }

    if (
      criteria.visibilityMin !== undefined ||
      criteria.visibilityMax !== undefined
    ) {
      where.visibility = Between(
        criteria.visibilityMin ?? 0,
        criteria.visibilityMax ?? 100000,
      );
    }

    if (
      criteria.pressureMin !== undefined ||
      criteria.pressureMax !== undefined
    ) {
      where.pressure = Between(
        criteria.pressureMin ?? 0,
        criteria.pressureMax ?? 10000,
      );
    }

    if (criteria.isCAVOK !== undefined) {
      where.isCAVOK = criteria.isCAVOK;
    }

    if (criteria.phenomenon) {
      where.phenomenons = ILike(`%${criteria.phenomenon}%`);
    }

    if (criteria.cloudType) {
      where.clouds = ILike(`%${criteria.cloudType}%`);
    }

    if (criteria.geom) {
      where.geom = criteria.geom;
    }

    const results = await this.metarRepository.find({ where });
    return results.map((metar) => this.parseJsonColumns(metar));
  }

  // Get all METARs (was MetarReportService.findAll)
  async getAllMetars(): Promise<Metar[]> {
    return await this.metarRepository.find();
  }

  // Get all columns list (was MetarReportService.getAllColumnsList)
  async getAllColumnsList(): Promise<string[]> {
    const metadata = this.metarRepository.metadata;
    return metadata.columns.map((column) => column.propertyName);
  }

  // Find by stationId (was MetarReportService.findByStationId)
  async findByStationId(stationId: string): Promise<Metar[]> {
    const metars = await this.metarRepository.find({
      where: { stationId },
    });
    if (!metars || metars.length === 0) {
      throw new Error(`No METAR found for stationId: ${stationId}`);
    }
    return metars;
  }

  // Get column data by name (was MetarReportService.getColumnDataByName)
  async getColumnDataByName(columnNames: string[]): Promise<any[]> {
    if (!columnNames || columnNames.length === 0) {
      throw new Error(`No column names specified!`);
    }
    const columns = await this.getAllColumnsList();
    const invalidColumns = columnNames.filter(
      (name) => !columns.includes(name),
    );
    if (invalidColumns.length > 0) {
      throw new Error(`Invalid columns: ${invalidColumns.join(', ')}`);
    }
    const selectObject = columnNames.reduce(
      (acc, columnName) => {
        acc[columnName] = true;
        return acc;
      },
      {} as Record<string, boolean>,
    );
    return this.metarRepository.find({ select: selectObject });
  }

  // Update filtered METARs based on where conditions
  async updateFilteredMetars(
    where: any,
    updates: Record<string, any>,
  ): Promise<{ count: number; message: string }> {
    try {
      // Find records that match the filter conditions
      const matchingRecords = await this.metarRepository.find({ where });

      if (matchingRecords.length === 0) {
        return {
          count: 0,
          message: 'No records found matching the filter conditions',
        };
      }

      // Update each matching record
      for (const record of matchingRecords) {
        // Handle special fields that need JSON processing
        if (updates.phenomenons && Array.isArray(updates.phenomenons)) {
          updates.phenomenons = JSON.stringify(updates.phenomenons);
        }
        if (updates.clouds && Array.isArray(updates.clouds)) {
          updates.clouds = JSON.stringify(updates.clouds);
        }

        // Apply updates
        Object.assign(record, updates);
      }

      // Save all updated records
      await this.metarRepository.save(matchingRecords);

      return {
        count: matchingRecords.length,
        message: `Successfully updated ${matchingRecords.length} METAR records`,
      };
    } catch (error) {
      throw new Error(`Failed to update filtered METARs: ${error.message}`);
    }
  }

  // Update filtered METAR logs based on where conditions
  async updateFilteredMetarLogs(
    where: any,
    updates: Record<string, any>,
  ): Promise<{ count: number; message: string }> {
    try {
      // Find records that match the filter conditions
      const matchingRecords = await this.metarLogRepository.find({ where });

      if (matchingRecords.length === 0) {
        return {
          count: 0,
          message: 'No records found matching the filter conditions',
        };
      }

      // Update each matching record
      for (const record of matchingRecords) {
        // Handle special fields that need JSON processing
        if (updates.phenomenons && Array.isArray(updates.phenomenons)) {
          updates.phenomenons = JSON.stringify(updates.phenomenons);
        }
        if (updates.clouds && Array.isArray(updates.clouds)) {
          updates.clouds = JSON.stringify(updates.clouds);
        }

        // Apply updates
        Object.assign(record, updates);
      }

      // Save all updated records
      await this.metarLogRepository.save(matchingRecords);

      return {
        count: matchingRecords.length,
        message: `Successfully updated ${matchingRecords.length} METAR log records`,
      };
    } catch (error) {
      throw new Error(`Failed to update filtered METAR logs: ${error.message}`);
    }
  }
}
