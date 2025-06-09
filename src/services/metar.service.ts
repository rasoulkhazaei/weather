import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Metar } from '../entities/metar.entity';
import { Repository } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class MetarService {
  private phenomenonCodes: Map<
    string,
    { id: string; description: string; descriptionFarsi: string; icon: string }
  > = new Map();

  constructor(
    @InjectRepository(Metar)
    private metarRepository: Repository<Metar>,
  ) {}

  public async loadPhenomenonCodes(): Promise<void> {
    try {
      const phenomenons = await this.metarRepository.query(`
        SELECT DISTINCT phid1, description, description_farsi, icon
        FROM phenomenons
        WHERE phid1 IS NOT NULL
      `);

      phenomenons.forEach((record: any) => {
        if (record.phid1) {
          this.phenomenonCodes.set(record.phid1, {
            id: record.phid1,
            description: record.description,
            descriptionFarsi: record.description_farsi,
            icon: record.icon,
          });
        }
      });

      console.log(
        'Loaded phenomenon codes:',
        Array.from(this.phenomenonCodes.keys()),
      );
    } catch (error) {
      console.error('Error loading phenomenon codes:', error);
    }
  }

  async parseAndSaveAllMetars(): Promise<Metar[]> {
    const metarsFolderPath = path.resolve(__dirname, '../../metars');
    const metarFiles = fs
      .readdirSync(metarsFolderPath)
      .filter((file) => file.endsWith('.metar'));
    const parsedMetars: Metar[] = [];

    // Load phenomenon codes before parsing
    await this.loadPhenomenonCodes();

    for (const fileName of metarFiles) {
      try {
        const filePath = path.join(metarsFolderPath, fileName);
        const data = fs.readFileSync(filePath, 'utf-8');
        const metarLines = data
          .split(/\r?\n/)
          .filter((line) => line.startsWith('METAR'));

        for (const line of metarLines) {
          try {
            const metarData = await this.parseMetarLine(line.trim());
            if (metarData) {
              const savedMetar = await this.metarRepository.save(metarData);
              parsedMetars.push(savedMetar);
            }
          } catch (error) {
            console.error(
              `Error parsing line from file ${fileName}: ${line}`,
              error,
            );
          }
        }
      } catch (error) {
        console.error(`Error processing file ${fileName}`, error);
      }
    }

    return parsedMetars.map((metar) => this.parseJsonColumns(metar));
  }

  private parseConditions(parts: string[]): any[] {
    const conditions = [];
    const weatherRegex =
      /^([+-]?)(VC)?(MI|PR|BC|DR|BL|SH|TS|FZ)?((?:DZ|RA|SN|SG|IC|PL|GR|GS|UP|BR|FG|FU|VA|DU|SA|HZ|PY|PO|SQ|FC|SS|DS)+)([A-Z]*)$/;

    for (const part of parts) {
      const match = part.match(weatherRegex);
      if (match) {
        const [, intensity, vicinity, descriptor, weather, qualifier] = match;

        // Split the weather code into individual phenomena
        const weatherCodes =
          weather.match(
            /(?:DZ|RA|SN|SG|IC|PL|GR|GS|UP|BR|FG|FU|VA|DU|SA|HZ|PY|PO|SQ|FC|SS|DS)/g,
          ) || [];

        for (const code of weatherCodes) {
          const phenomenon = this.phenomenonCodes.get(code);
          if (phenomenon) {
            conditions.push({
              id: phenomenon.id,
              description: phenomenon.description,
              descriptionFarsi: phenomenon.descriptionFarsi,
              icon: phenomenon.icon,
            });
          } else {
            console.warn(`Unknown weather phenomenon code: ${code}`);
          }
        }
      }
    }

    return conditions;
  }

  public async parseMetarLine(line: string): Promise<Partial<Metar>> {
    const metar: Partial<Metar> = {};
    const parts = line.split(' ');

    // 1. Station Identifier
    metar.stationId = parts[1];
    metar.rawText = line;
    metar.reportTime = this.parseDateTime(parts[2]);
    metar.phenomenons = '[]'; // Initialize as empty string
    metar.clouds = '[]'; // Initialize as empty string

    // 2. Wind
    const windPart = parts.find((p) => p.endsWith('KT'));
    if (windPart) {
      const [direction, speed] = windPart.match(/\d+/g) || [];
      metar.windDirection = direction ? parseInt(direction) : null;
      metar.windspeed = speed ? parseFloat(speed) : null;
    }

    // 3. Visibility and CAVOK
    const visibilityIndex = parts.findIndex(
      (p) => p.endsWith('SM') || p === 'CAVOK',
    );
    if (visibilityIndex !== -1) {
      const visibilityPart = parts[visibilityIndex];
      if (visibilityPart === 'CAVOK') {
        metar.isCAVOK = true;
        metar.visibilityMeters = 10000; // CAVOK implies visibility >= 10km
      } else {
        metar.isCAVOK = false;
        const visibilityMiles = this.parseVisibility(visibilityPart);
        metar.visibilityMeters = visibilityMiles
          ? this.milesToMeters(visibilityMiles)
          : null;
      }
    }

    // 4. Weather Phenomena
    const weatherStartIndex = visibilityIndex + 1;
    const cloudIndex = parts.findIndex((p) =>
      ['FEW', 'SCT', 'BKN', 'OVC', 'VV'].some((c) => p.startsWith(c)),
    );
    const weatherParts =
      cloudIndex !== -1
        ? parts.slice(weatherStartIndex, cloudIndex)
        : parts.slice(weatherStartIndex);

    // Parse phenomenons
    const phenomenons = this.parseConditions(weatherParts);
    if (phenomenons && phenomenons.length > 0) {
      metar.phenomenons = JSON.stringify(phenomenons);

      // Set icon based on phenomenons
      const sortedPhenomenons = [...phenomenons].sort((a, b) => {
        const severityA = this.getPhenomenonSeverity(a);
        const severityB = this.getPhenomenonSeverity(b);
        return severityB - severityA;
      });
      metar.icon = sortedPhenomenons[0].icon;

      // If there are any phenomena, CAVOK is false
      if (metar.isCAVOK) {
        metar.isCAVOK = false;
      }
    } else {
      metar.phenomenons = '[]'; // Assign empty string
    }

    // 5. Clouds
    const clouds = this.parseClouds(parts);
    if (clouds && clouds.length > 0) {
      metar.clouds = JSON.stringify(clouds);

      // Check if clouds invalidate CAVOK
      if (metar.isCAVOK) {
        const hasLowClouds = clouds.some((c) => c.altitude < 5000);
        const hasCumulonimbus = clouds.some(
          (c) => c.modifier === 'Cumulonimbus',
        );
        if (hasLowClouds || hasCumulonimbus) {
          metar.isCAVOK = false;
        }
      }

      // If no phenomenons, set icon based on clouds
      if (!metar.icon) {
        const cloudCover = clouds[0].type;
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
      metar.clouds = '[]'; // Assign empty string
      if (!metar.icon) {
        metar.icon = 'clear-day';
      }
    }

    // 6. Temperature and Dew Point
    const tempIndex = parts.findIndex((p) => p.includes('/'));
    if (tempIndex !== -1) {
      const tempPart = parts[tempIndex];
      const [tempCStr, dewCStr] = tempPart.split('/');
      metar.temperatureC = this.parseTemperature(tempCStr);
      metar.dewPointC = this.parseTemperature(dewCStr);
      metar.humidity =
        metar.temperatureC && metar.dewPointC
          ? this.calculateHumidity(metar.temperatureC, metar.dewPointC)
          : null;
    }

    // 7. Altimeter
    const pressurePart = parts.find((p) => p.startsWith('Q'));
    if (pressurePart) {
      metar.pressure = parseInt(pressurePart.slice(1));
    }

    // 8. Flight Category
    metar.flightCategory = this.determineFlightCategory(
      metar.visibilityMeters
        ? this.metersToMiles(metar.visibilityMeters)
        : null,
      { altitude: clouds?.[0]?.altitude },
    );

    // Handle NIL reports
    if (line.includes('NIL')) {
      return {
        stationId: metar.stationId,
        reportTime: metar.reportTime,
        rawText: line,
        windDirection: null,
        windspeed: 0,
        phenomenons: '[]',
        clouds: '[]',
        icon: 'clear-day',
        isCAVOK: false,
      };
    }

    // Stringify phenomenons and clouds before returning
    // metar.phenomenons = JSON.stringify(metar.phenomenons);
    // metar.clouds = JSON.stringify(metar.clouds);

    return metar;
  }

  private getPhenomenonSeverity(phenomenon: any): number {
    // Thunderstorms are most severe
    if (phenomenon.code.includes('TS')) return 7;

    // Heavy precipitation
    if (phenomenon.intensity === '+') {
      if (phenomenon.code.includes('RA') || phenomenon.code.includes('SN'))
        return 6;
      if (phenomenon.code.includes('GR') || phenomenon.code.includes('GS'))
        return 5;
    }

    // Moderate precipitation
    if (phenomenon.code.includes('RA') || phenomenon.code.includes('SN'))
      return 4;
    if (phenomenon.code.includes('GR') || phenomenon.code.includes('GS'))
      return 3;

    // Light precipitation
    if (phenomenon.intensity === '-') {
      if (phenomenon.code.includes('RA') || phenomenon.code.includes('SN'))
        return 2;
    }

    // Reduced visibility
    if (phenomenon.code.includes('FG') || phenomenon.code.includes('BR'))
      return 1;

    // Other phenomena
    return 0;
  }

  private parseClouds(parts: string[]): any[] {
    const cloudTypes = ['FEW', 'SCT', 'BKN', 'OVC', 'VV'];
    const clouds = [];
    parts.forEach((part) => {
      cloudTypes.forEach((type) => {
        if (part.startsWith(type)) {
          const altitudeMatch = part.match(/\d{3}/);
          if (altitudeMatch) {
            clouds.push({
              type: type,
              altitude: parseInt(altitudeMatch[0]) * 100,
              modifier: part.includes('CB') ? 'Cumulonimbus' : null,
            });
          }
        }
      });
    });
    return clouds.length ? clouds : null;
  }

  private parseDateTime(dateTimeStr: string): Date {
    const now = new Date();
    const day = parseInt(dateTimeStr.substring(0, 2));
    const hour = parseInt(dateTimeStr.substring(2, 4));
    const minute = parseInt(dateTimeStr.substring(4, 6));

    const date = new Date(now.getFullYear(), now.getMonth(), day, hour, minute);
    if (date > now) {
      date.setMonth(date.getMonth() - 1);
    }
    return date;
  }

  private parseVisibility(visibilityStr: string): number | null {
    if (visibilityStr === 'CAVOK') return 10;
    const match = visibilityStr.match(/(\d+)/);
    return match ? parseFloat(match[1]) : null;
  }

  private parseTemperature(tempStr: string): number | null {
    if (tempStr === 'M') return null;
    const isNegative = tempStr.startsWith('M');
    const value = parseInt(isNegative ? tempStr.slice(1) : tempStr);
    return isNegative ? -value : value;
  }

  private milesToMeters(miles: number): number {
    return Math.round(miles * 1609.34);
  }

  private metersToMiles(meters: number): number {
    return meters / 1609.34;
  }

  private calculateHumidity(tempC: number, dewC: number): number {
    const e = 6.11 * Math.exp((17.27 * dewC) / (dewC + 237.3));
    const es = 6.11 * Math.exp((17.27 * tempC) / (tempC + 237.3));
    return Math.round((e / es) * 100);
  }

  private determineFlightCategory(
    visibility: number | null,
    ceiling: any,
  ): string {
    if (!visibility) return 'LIFR';
    if (visibility >= 5 && (!ceiling || ceiling.altitude >= 3000)) return 'VFR';
    if (visibility >= 3 && (!ceiling || ceiling.altitude >= 1000))
      return 'MVFR';
    if (visibility >= 1 && (!ceiling || ceiling.altitude >= 500)) return 'IFR';
    return 'LIFR';
  }

  private parseJsonColumns(metar: Metar): Metar {
    console.log(`Parsing JSON columns for station: ${metar.stationId}`);
    console.log(
      `Type of metar.phenomenons before parsing: ${typeof metar.phenomenons}`,
    );
    console.log(
      `Value of metar.phenomenons before parsing: ${metar.phenomenons}`,
    );
    if (metar.phenomenons && typeof metar.phenomenons === 'string') {
      try {
        metar.phenomenons = JSON.parse(metar.phenomenons);
        console.log(
          `Type of metar.phenomenons after parsing: ${typeof metar.phenomenons}`,
        );
        console.log(
          `Value of metar.phenomenons after parsing: ${JSON.stringify(metar.phenomenons)}`,
        );
      } catch (e) {
        console.error('Failed to parse phenomenons JSON string:', e);
        metar.phenomenons = []; // Assign empty array on parsing error
      }
    }
    console.log(`Type of metar.clouds before parsing: ${typeof metar.clouds}`);
    console.log(`Value of metar.clouds before parsing: ${metar.clouds}`);
    if (metar.clouds && typeof metar.clouds === 'string') {
      try {
        metar.clouds = JSON.parse(metar.clouds);
        console.log(
          `Type of metar.clouds after parsing: ${typeof metar.clouds}`,
        );
        console.log(
          `Value of metar.clouds after parsing: ${JSON.stringify(metar.clouds)}`,
        );
      } catch (e) {
        console.error('Failed to parse clouds JSON string:', e);
        metar.clouds = []; // Assign empty array on parsing error
      }
    }
    return metar;
  }

  async findOne(id: number): Promise<Metar | undefined> {
    const metar = await this.metarRepository.findOne({ where: { id } });
    if (metar) {
      return this.parseJsonColumns(metar);
    }
    return undefined;
  }
}
