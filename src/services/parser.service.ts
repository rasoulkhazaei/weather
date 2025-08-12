import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Metar } from '../entities/metar.entity';
import { Repository } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';
import { parseMetar as parseMetarString, IMetar } from 'metar-taf-parser';
import * as chokidar from 'chokidar';

@Injectable()
export class ParserService {
  private tafReports: Map<string, { timestamp: number; content: string }[]> =
    new Map();

  constructor(
    @InjectRepository(Metar)
    private metarRepository: Repository<Metar>,
  ) {
    this.watchMetarDirectory();
    this.parseAndSaveAllMetars(); // Initial parse
  }

  watchMetarDirectory() {
    const metarsFolderPath = path.resolve(__dirname, '../../havabin/met');
    const watcher = chokidar.watch(metarsFolderPath, {
      persistent: true,
      ignoreInitial: true,
    });

    watcher.on('add', async (filePath) => {
      const fileName = path.basename(filePath);
      if (/^\d+$/.test(fileName)) {
        console.log(`New METAR file detected: ${fileName}`);
        await this.parseAndSaveAllMetars();
      }
    });
  }

  private async loadTafReports(): Promise<void> {
    const tafFolderPath = path.resolve(__dirname, '../../havabin/taf');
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
      } catch {
        // ignore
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
    // Only return TAF if it's within 6 hours (21600 seconds) of the METAR
    return Math.abs(closestTaf.timestamp - metarTimestamp) <= 21600
      ? closestTaf.content
      : null;
  }

  async parseAndSaveAllMetars(): Promise<Metar[]> {
    const metarsFolderPath = path.resolve(__dirname, '../../havabin/met');
    const metarFiles = fs
      .readdirSync(metarsFolderPath)
      .filter((file) => /^\d+$/.test(file));
    const parsedMetars: Metar[] = [];

    await this.loadTafReports();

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

            const metarData = await this.parseMetarLine(
              line.trim(),
              reportDate.getTime() / 1000,
            );
            if (metarData) {
              const closestTaf = this.findClosestTaf(
                metarData.stationId,
                reportDate.getTime() / 1000,
              );
              metarData.tafor = closestTaf || 'NO DATA';
              metarData.icon = metarData.icon || 'clear-day';
              const savedMetar = await this.metarRepository.save(metarData);
              parsedMetars.push(savedMetar);
            }
          } catch {
            // ignore
          }
        }
      } catch {
        // ignore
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
        tafor: 'NO DATA',
        icon: 'clear-day',
      };

      try {
        const station = await this.metarRepository.query(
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

        if (station?.length) {
          // Convert the geom string to a proper GeoJSON object
          const geomStr = station[0].geom;
          if (geomStr) {
            const match = geomStr.match(/POINT\(([\d.]+) ([\d.]+)\)/);
            if (match) {
              const [, lon, lat] = match;
              const geoJson = {
                type: 'Point',
                coordinates: [parseFloat(lon), parseFloat(lat)],
              };
              metar.geom = JSON.stringify(geoJson);
            } else {
              metar.geom = 'NO DATA';
            }
          } else {
            metar.geom = 'NO DATA';
          }
          metar.isCenter = station[0].is_center || false;
          metar.stationNameFarsi = station[0].station_name_farsi;
        } else {
          metar.geom = 'NO DATA';
          metar.isCenter = false;
          metar.stationNameFarsi = 'unknown';
        }
      } catch {
        metar.geom = 'NO DATA';
        metar.isCenter = false;
        metar.stationNameFarsi = 'unknown';
      }

      if (parsedMetar.wind) {
        metar.windDirection = parsedMetar.wind.degrees;
        metar.windSpeed = parsedMetar.wind.speed;
      }

      if (parsedMetar.visibility) {
        metar.visibility = parsedMetar.visibility.value;
      }

      if (parsedMetar.temperature) {
        metar.temperature = parsedMetar.temperature;
      }
      if (parsedMetar.dewPoint) {
        metar.dewpoint = parsedMetar.dewPoint;
      }
      if (metar.temperature !== undefined && metar.dewpoint !== undefined) {
        // If you want to keep humidity, add it to the entity, otherwise remove this block
        // metar.humidity = this.calculateHumidity(metar.temperature, metar.dewpoint);
      }

      if (parsedMetar.altimeter) {
        const value = parsedMetar.altimeter.value;
        // If value is greater than 1000, it's in hPa, convert to inHg
        // If value is less than 1000, it's already in inHg
        const pressureInHg = value > 1000 ? value / 33.8639 : value;
        metar.pressure = pressureInHg;
      } else {
        metar.pressure = null;
      }

      if (parsedMetar.clouds?.length) {
        const clouds = parsedMetar.clouds.map((cloud) => ({
          quantity: cloud.quantity,
          height: cloud.height,
          modifier: cloud.type || null,
        }));
        metar.clouds = JSON.stringify(clouds);

        if (!metar.icon) {
          const cloudCover = clouds[0].quantity;
          metar.icon =
            cloudCover === 'FEW'
              ? 'cloudy-1-day'
              : cloudCover === 'SCT'
                ? 'cloudy-2-day'
                : cloudCover === 'BKN' || cloudCover === 'OVC'
                  ? 'cloudy-3-day'
                  : 'clear-day';
        }
      } else {
        metar.clouds = '[]';
        if (!metar.icon) metar.icon = 'clear-day';
      }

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
            }
          }
        }
        if (phenomenons.length) {
          metar.phenomenons = JSON.stringify(phenomenons);
          metar.icon = phenomenons[0].icon;
        }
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
      metar.geom = metar.geom || 'NO DATA';
      return metar;
    } catch {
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

    // Convert pressure back to decimal for display
    if (metar.pressure !== null) {
      metar.pressure = Number(metar.pressure.toFixed(2));
    }

    return metar;
  }
}
