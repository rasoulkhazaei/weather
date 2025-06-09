import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Metar } from '../entities/metar.entity';
import { Station } from '../entities/station.entity';
import { Repository, Between, ILike } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';
import { parseMetar as parseMetarString, IMetar, ICloud, CloudQuantity } from 'metar-taf-parser';
import { Cron, CronExpression } from '@nestjs/schedule';
import { FindOptionsWhere } from 'typeorm';

interface CloudData {
  type: string;
  height: number;
}

interface PhenomenonData {
  type: string;
  intensity: string;
}

@Injectable()
export class MetarService {
  private tafReports: Map<string, { timestamp: number, content: string }[]> = new Map();
  private lastProcessedFiles: Set<string> = new Set();

  constructor(
    @InjectRepository(Metar)
    private metarRepository: Repository<Metar>,
    @InjectRepository(Station)
    private stationRepository: Repository<Station>,
  ) {
    // Start the initial parsing
    this.parseAndSaveAllMetars();
  }

  @Cron(CronExpression.EVERY_10_MINUTES)
  async checkForNewMetars() {
    console.log('Checking for new METAR files...');
    const metarsFolderPath = path.resolve(__dirname, '../../havabin/met');
    const metarFiles = fs.readdirSync(metarsFolderPath).filter(file => /^\d+$/.test(file));
    
    const newFiles = metarFiles.filter(file => !this.lastProcessedFiles.has(file));
    
    if (newFiles.length > 0) {
      console.log(`Found ${newFiles.length} new METAR files to process`);
      await this.parseAndSaveAllMetars();
      newFiles.forEach(file => this.lastProcessedFiles.add(file));
    } else {
      console.log('No new METAR files found');
    }
  }

  private async loadTafReports(): Promise<void> {
    const tafFolderPath = path.resolve(__dirname, '../../havabin/taf');
    const tafFiles = fs.readdirSync(tafFolderPath).filter(file => /^\d+$/.test(file));

    for (const fileName of tafFiles) {
      try {
        const filePath = path.join(tafFolderPath, fileName);
        const content = fs.readFileSync(filePath, 'utf-8');
        const tafReports = content.split(/\r?\n/).reduce((acc: string[], line: string) => {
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
        const fileTimestamp = new Date(Date.UTC(year, month, day, hour)).getTime() / 1000;

        for (const report of tafReports) {
          const parts = report.split(' ');
          if (parts.length >= 2) {
            const stationId = parts[1];
            
            if (!this.tafReports.has(stationId)) {
              this.tafReports.set(stationId, []);
            }
            this.tafReports.get(stationId)?.push({ timestamp: fileTimestamp, content: report });
          }
        }
    } catch (error) {
        console.error(`Error processing TAF file ${fileName}:`, error);
      }
    }
  }

  private findClosestTaf(stationId: string, metarTimestamp: number): string | null {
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
    return Math.abs(closestTaf.timestamp - metarTimestamp) <= 21600 ? closestTaf.content : null;
  }

  async parseAndSaveAllMetars(): Promise<Metar[]> {
    const metarsFolderPath = path.resolve(__dirname, '../../havabin/met');
    const metarFiles = fs.readdirSync(metarsFolderPath).filter(file => /^\d+$/.test(file));
    const parsedMetars: Metar[] = [];

    await this.loadTafReports();

    for (const fileName of metarFiles) {
      try {
        const filePath = path.join(metarsFolderPath, fileName);
        const data = fs.readFileSync(filePath, 'utf-8');
        const metarLines = data.split(/\r?\n/).filter(line => line.startsWith('METAR'));

        for (const line of metarLines) {
          try {
            // Parse the file name timestamp (YYMMDDHH format)
            const year = 2000 + parseInt(fileName.substring(0, 2));
            const month = parseInt(fileName.substring(2, 4)) - 1; // JavaScript months are 0-based
            const day = parseInt(fileName.substring(4, 6));
            const hour = parseInt(fileName.substring(6, 8));

            // Extract the minute from the METAR message
            const timestampMatch = line.match(/(\d{6})Z/);
            if (!timestampMatch) continue;
            
            const timestampStr = timestampMatch[1];
            const metarDay = parseInt(timestampStr.substring(0, 2));
            const metarHour = parseInt(timestampStr.substring(2, 4));
            const metarMinute = parseInt(timestampStr.substring(4, 6));
            
            // Create the report date using the file timestamp for year/month and METAR for day/hour/minute
            const reportDate = new Date(Date.UTC(year, month, metarDay, metarHour, metarMinute));

            const metarData = await this.parseMetarLine(line.trim(), reportDate.getTime() / 1000);
            if (metarData) {
              metarData.tafor = this.findClosestTaf(metarData.stationId, reportDate.getTime() / 1000) || 'NO DATA';
              const savedMetar = await this.metarRepository.save(metarData);
              parsedMetars.push(savedMetar);
            }
          } catch (error) {
            console.error(`Error parsing line from file ${fileName}: ${line}`, error);
          }
        }
      } catch (error) {
        console.error(`Error processing file ${fileName}`, error);
      }
    }

    return parsedMetars.map(metar => this.parseJsonColumns(metar));
  }

  public async parseMetarLine(line: string, timestamp: number): Promise<Partial<Metar>> {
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
        pressure: parsedMetar.altimeter ? (parsedMetar.altimeter.value > 1000 ? parsedMetar.altimeter.value / 33.8639 : parsedMetar.altimeter.value) : null,
        tafor: 'NO DATA'
      };

      try {
        const stationData = await this.metarRepository.query(`
          SELECT 
            CASE 
              WHEN ST_X(geom) = -999 AND ST_Y(geom) = -999 THEN 'NO DATA'
              ELSE encode(ST_AsEWKB(geom), 'hex')
            END as geom,
            is_center,
            station_name_farsi
          FROM station
          WHERE station_id = $1
        `, [metar.stationId]);

        if (stationData?.length) {
          metar.geom = stationData[0].geom;
          metar.isCenter = Boolean(stationData[0].is_center);
          metar.stationnamefarsi = stationData[0].station_name_farsi;
        } else {
          metar.geom = 'NO DATA';
          metar.isCenter = false;
          metar.stationnamefarsi = 'unknown';
        }
      } catch (error) {
        console.error(`Error fetching station data for ${metar.stationId}:`, error);
        metar.geom = 'NO DATA';
        metar.isCenter = false;
        metar.stationnamefarsi = 'unknown';
      }

      // Parse phenomena first - phenomena icons take precedence
      if (parsedMetar.weatherConditions?.length) {
        const phenomenons = [];
        for (const condition of parsedMetar.weatherConditions) {
          for (const phenomenon of condition.phenomenons) {
            const phenomenonData = await this.metarRepository.query(`
              SELECT phid1 as id, description, description_farsi as descriptionFarsi, icon
              FROM phenomenons
              WHERE phid1 = $1
            `, [phenomenon]);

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
        const cloudData: CloudData[] = parsedMetar.clouds.map(cloud => ({
          type: cloud.quantity || '',
          height: cloud.height || 0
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
      } catch (e) {
        metar.phenomenons = '[]';
      }
    }

    if (metar.clouds && typeof metar.clouds === 'string') {
      try {
        metar.clouds = JSON.parse(metar.clouds);
      } catch (e) {
        metar.clouds = '[]';
      }
    }

    return metar;
  }

  async findOne(id: number): Promise<Metar | undefined> {
    const metar = await this.metarRepository.findOne({ where: { id } });
    return metar ? this.parseJsonColumns(metar) : undefined;
  }

  async getLatestMetarForStation(stationId: string): Promise<Metar | null> {
    const metar = await this.metarRepository.findOne({
      where: { stationId },
      order: { reportTime: 'DESC' }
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
        criteria.endDate || new Date()
      );
    }

    if (criteria.temperatureMin !== undefined || criteria.temperatureMax !== undefined) {
      where.temperature = Between(
        criteria.temperatureMin ?? -100,
        criteria.temperatureMax ?? 100
      );
    }

    if (criteria.windSpeedMin !== undefined || criteria.windSpeedMax !== undefined) {
      where.windSpeed = Between(
        criteria.windSpeedMin ?? 0,
        criteria.windSpeedMax ?? 1000
      );
    }

    if (criteria.visibilityMin !== undefined || criteria.visibilityMax !== undefined) {
      where.visibility = Between(
        criteria.visibilityMin ?? 0,
        criteria.visibilityMax ?? 100000
      );
    }

    if (criteria.pressureMin !== undefined || criteria.pressureMax !== undefined) {
      where.pressure = Between(
        criteria.pressureMin ?? 0,
        criteria.pressureMax ?? 10000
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
    return results.map(metar => this.parseJsonColumns(metar));
  }
}
