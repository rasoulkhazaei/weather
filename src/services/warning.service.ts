import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ReportLogService } from '../common/services/report-log.service';
import { ValidationWindowService } from '../common/services/validation-window.service';
import { Repository } from 'typeorm';
import { Warning } from '../entities/warning.entity';
import * as fs from 'fs';
import * as path from 'path';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class WarningService {
  private readonly warningFolder = 'havabin/warn';
  private lastProcessedFiles: Set<string> = new Set();

  constructor(
    @InjectRepository(Warning)
    private warningRepository: Repository<Warning>,
      private readonly reportLogService: ReportLogService,
      private readonly validationWindowService: ValidationWindowService,
  ) {
    // Start the initial parsing
    this.parseAndSaveAllWarnings();
  }

  @Cron(CronExpression.EVERY_10_MINUTES)
  async checkForNewWarnings() {
    const warningFolderPath = path.resolve(__dirname, '../../havabin/warn');
    const warningFiles = fs
      .readdirSync(warningFolderPath)
      .filter((file) => /^\d+$/.test(file));

    const newFiles = warningFiles.filter(
      (file) => !this.lastProcessedFiles.has(file),
    );

    if (newFiles.length > 0) {
      await this.parseAndSaveAllWarnings();
      newFiles.forEach((file) => this.lastProcessedFiles.add(file));
    }
  }

  private parseStations(warningLines: string[]): string {
    // Look for station IDs in the warning lines
    // Station IDs can be either 4-letter ICAO codes (like OIII, OISL) or numeric IDs (like 40706, 40707)
    const stationIds: string[] = [];
    
    for (const line of warningLines) {
      // Look for 4-letter ICAO codes (uppercase letters)
      const icaoMatches = line.match(/\b[A-Z]{4}\b/g);
      if (icaoMatches) {
        stationIds.push(...icaoMatches);
      }
      
      // Look for numeric station IDs (5-digit numbers)
      const numericMatches = line.match(/\b\d{5}\b/g);
      if (numericMatches) {
        stationIds.push(...numericMatches);
      }
    }
    
    // Remove duplicates and filter out common non-station words
    const commonWords = ['ZCZC', 'WOIR', 'OIIX', 'WARNING', 'VALID', 'TEHRAN', 'FIR', 'SFC', 'WSPD', 'MAX', 'OBS', 'FCST', 'NNNN', 'OVER'];
    const uniqueStations = [...new Set(stationIds)]
      .filter(station => !commonWords.includes(station))
      .filter(station => 
        // Accept 4-letter ICAO codes
        (station.length === 4 && /^[A-Z]{4}$/.test(station)) ||
        // Accept 5-digit numeric codes
        (station.length === 5 && /^\d{5}$/.test(station))
      );
    
    // If no valid stations found, return empty string
    if (uniqueStations.length === 0) {
      return '';
    }
    
    return uniqueStations.join(',');
  }

  private parseValidTime(validLine: string, reportDate: Date): Date {
    // Extract the time part after "VALID" (format: DDhhmm)
    const timeMatch = validLine.match(/VALID\s+\d{6}\/(\d{6})/);
    if (!timeMatch) return reportDate;

    const timeCode = timeMatch[1];
    const day = timeCode.substring(0, 2);
    const hour = timeCode.substring(2, 4);
    const minute = timeCode.substring(4, 6);

    // Use the year and month from the report date
    const validTime = new Date(reportDate);
    validTime.setDate(parseInt(day));
    validTime.setHours(parseInt(hour));
    validTime.setMinutes(parseInt(minute));

    return validTime;
  }

  async parseAndSaveAllWarnings(saveToDb: boolean = true): Promise<Warning[]> {
    const warnings: Warning[] = [];
    const now = Date.now();

    try {
      const files = fs.readdirSync(this.warningFolder);

      for (const file of files) {
        const filePath = path.join(this.warningFolder, file);
        const content = fs.readFileSync(filePath, 'utf8');

        // Split content into individual warnings by ZCZC
        const warningBlocks = content
          .split('ZCZC')
          .filter((block) => block.trim());

        for (const block of warningBlocks) {
          try {
            // Split into lines and filter out empty lines
            const lines = block
              .trim()
              .split('\n')
              .map((line) => line.trim())
              .filter((line) => line.length > 0);

            if (lines.length < 2) {
              continue;
            }

            // Find the line containing "WARNING" and extract the station ID
            const warningLine = lines.find((line) => line.includes('WARNING'));
            if (!warningLine) {
              continue;
            }

            // Extract time from the warning line (format: DDhhmm)
            const timeMatch = warningLine.match(/\d{6}/);
            if (!timeMatch) {
              continue;
            }

            const timeCode = timeMatch[0];
            const day = timeCode.substring(0, 2);
            const hour = timeCode.substring(2, 4);
            const minute = timeCode.substring(4, 6);

            // Get year and month from the file name (format: YYMMDDHH)
            const year = '20' + file.substring(0, 2);
            const month = file.substring(2, 4);

            const reportTime = new Date(
              Date.UTC(
                parseInt(year),
                parseInt(month) - 1,
                parseInt(day),
                parseInt(hour),
                parseInt(minute),
              ),
            );

            // Parse station IDs from all warning lines
            const stations = this.parseStations(lines);
            if (!stations) continue;

            // Find the VALID line to get valid time
            const validLine = lines.find((line) => line.includes('VALID'));
            const validTime = validLine
              ? this.parseValidTime(validLine, reportTime)
              : reportTime;

            // Get only the warning content (from WARNING line to =)
            const warningStartIndex = lines.findIndex((line) =>
              line.includes('WARNING'),
            );
            const warningEndIndex = lines.findIndex((line) =>
              line.endsWith('='),
            );

            if (warningStartIndex === -1 || warningEndIndex === -1) {
              continue;
            }

            const warningContent = lines
              .slice(warningStartIndex, warningEndIndex + 1)
              .join('\n');

            // Check if this warning already exists
            const existingWarning = await this.warningRepository.findOne({
              where: {
                reportTime,
                stations,
              },
            });

            if (!this.validationWindowService.shouldAccept('warning', reportTime, now)) {
              continue;
            }

            if (saveToDb) {
              if (existingWarning) {
                // Update existing warning
                existingWarning.rawText = warningContent;
                existingWarning.validTime = validTime;
                await this.warningRepository.save(existingWarning);
                await this.reportLogService.log({
                  type: 'warning',
                  reportTime: existingWarning.reportTime,
                  rawText: existingWarning.rawText,
                  stationId: existingWarning.stations,
                  jsonData: existingWarning as any,
                  source: 'parse',
                });
                warnings.push(existingWarning);
              } else {
                // Create new warning
                const warning = this.warningRepository.create({
                  reportTime,
                  stations,
                  rawText: warningContent,
                  validTime,
                });

                await this.warningRepository.save(warning);
                await this.reportLogService.log({
                  type: 'warning',
                  reportTime: warning.reportTime,
                  rawText: warning.rawText,
                  stationId: warning.stations,
                  jsonData: warning as any,
                  source: 'parse',
                });
                warnings.push(warning);
              }
            } else {
              // Just add to warnings list without saving
              if (existingWarning) {
                existingWarning.rawText = warningContent;
                existingWarning.validTime = validTime;
                warnings.push(existingWarning);
              } else {
                const warning = this.warningRepository.create({
                  reportTime,
                  stations,
                  rawText: warningContent,
                  validTime,
                });
                warnings.push(warning);
              }
            }
          } catch (error) {
            console.error('Error processing warning block:', error);
            continue;
          }
        }
      }

      return warnings;
    } catch (error) {
      throw error;
    }
  }

  async getLatestWarning(stationId: string): Promise<Warning | null> {
    return this.warningRepository.findOne({
      where: { stations: stationId },
      order: { reportTime: 'DESC' },
    });
  }
}
