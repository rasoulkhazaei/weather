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

  private parseStations(overLines: string[]): string {
    // Get only the last OVER line
    const lastOverLine = overLines[overLines.length - 1];

    // Split the line by "OVER" to get all OVER statements
    const parts = lastOverLine.split('OVER');
    // Skip the first part (before any OVER)
    const stationsPart = parts.slice(1)[0].trim();

    // Split by commas and handle "AND" cases
    const allStations = stationsPart.split(',').flatMap((stationPart) => {
      // If the part contains "AND", split it and take both parts
      if (stationPart.includes('AND')) {
        return stationPart.split('AND').map((p) => p.trim());
      }
      return stationPart.trim();
    });

    // Filter out empty strings and "AND", remove = signs, and remove duplicates
    const uniqueStations = [
      ...new Set(
        allStations
          .filter((station) => station && station !== 'AND')
          .map((station) => station.replace('=', '').trim()),
      ),
    ];

    // Join all stations with commas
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

  async parseAndSaveAllWarnings(): Promise<Warning[]> {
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

            // Find all OVER lines to get stations
            const overLines = lines.filter((line) => line.includes('OVER'));
            if (overLines.length === 0) continue;

            const stations = this.parseStations(overLines);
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
