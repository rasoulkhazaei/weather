import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ReportLogService } from '../common/services/report-log.service';
import { ValidationWindowService } from '../common/services/validation-window.service';
import { Repository } from 'typeorm';
import { OtherData } from '../entities/otherdata.entity';
import { Station } from '../entities/station.entity';
import * as fs from 'fs';
import * as path from 'path';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class OtherDataService {
  private readonly sigFolder = 'havabin/sig';
  private readonly airFolder = 'havabin/air';
  private lastProcessedFiles: Set<string> = new Set();

  constructor(
    @InjectRepository(OtherData)
    private otherDataRepository: Repository<OtherData>,
    @InjectRepository(Station)
    private stationRepository: Repository<Station>,
    private readonly reportLogService: ReportLogService,
    private readonly validationWindowService: ValidationWindowService,
  ) {
    // Start the initial parsing
    this.parseAndSaveAllReports();
  }

  @Cron(CronExpression.EVERY_10_MINUTES)
  async checkForNewReports() {
    const sigFolderPath = path.resolve(__dirname, '../../', this.sigFolder);
    const airFolderPath = path.resolve(__dirname, '../../', this.airFolder);

    const sigFiles = fs
      .readdirSync(sigFolderPath)
      .filter((file) => /^\d+$/.test(file));
    const airFiles = fs
      .readdirSync(airFolderPath)
      .filter((file) => /^\d+$/.test(file));

    const newFiles = [...sigFiles, ...airFiles].filter(
      (file) => !this.lastProcessedFiles.has(file),
    );

    if (newFiles.length > 0) {
      await this.parseAndSaveAllReports();
      newFiles.forEach((file) => this.lastProcessedFiles.add(file));
    }
  }

  private extractStationId(reportContent: string): string {
    // Extract FIR identifier from SIGMET/AIRMET reports
    // Look for patterns like OIII, OIIX, etc.
    // First try to find the FIR identifier in the SIGMET/AIRMET line
    const sigmetAirmetLine = reportContent.match(/[A-Z]{4}\s+(SIGMET|AIRMET)/);
    if (sigmetAirmetLine) {
      const firMatch = sigmetAirmetLine[0].match(/\b[A-Z]{4}\b/);
      if (firMatch) return firMatch[0];
    }
    
    // Fallback: look for any 4-letter uppercase pattern
    const firMatch = reportContent.match(/\b[A-Z]{4}\b/);
    return firMatch ? firMatch[0] : 'UNKNOWN';
  }

  private async findUniqueReportTime(
    type: string,
    baseTime: Date,
  ): Promise<Date> {
    let currentTime = baseTime;
    let counter = 1;

    while (true) {
      const existing = await this.otherDataRepository.findOne({
        where: { type, reportTime: currentTime },
      });

      if (!existing) {
        return currentTime;
      }

      // Add one second to the time for each duplicate
      currentTime = new Date(baseTime.getTime() + counter * 1000);
      counter++;
    }
  }

  async parseAndSaveAllReports(saveToDb: boolean = true): Promise<OtherData[]> {
    const savedReports: OtherData[] = [];
    const now = Date.now();

    try {
      // Process SIGMET reports
      const sigFiles = fs.readdirSync(this.sigFolder).filter((file) => {
        const filePath = path.join(this.sigFolder, file);
        return fs.statSync(filePath).isFile() && /^\d+$/.test(file);
      });

      for (const file of sigFiles) {
        const filePath = path.join(this.sigFolder, file);
        const content = fs.readFileSync(filePath, 'utf8');

        // Split content into individual reports by ZCZC
        const reportBlocks = content
          .split('ZCZC')
          .filter((block) => block.trim());

        for (const block of reportBlocks) {
          try {
            const lines = block
              .trim()
              .split('\n')
              .map((line) => line.trim())
              .filter((line) => line.length > 0);

            if (lines.length < 2) continue;

            // Find the line containing "SIGMET" and extract time
            const sigmetLine = lines.find((line) => line.includes('SIGMET'));
            if (!sigmetLine) continue;

            // Extract time from the SIGMET line (format: DDhhmm)
            const timeMatch = sigmetLine.match(/\d{6}/);
            if (!timeMatch) continue;

            const timeCode = timeMatch[0];
            const day = timeCode.substring(0, 2);
            const hour = timeCode.substring(2, 4);
            const minute = timeCode.substring(4, 6);

            // Get year and month from the file name (format: YYMMDDHH)
            const year = '20' + file.substring(0, 2);
            const month = file.substring(2, 4);

            const baseReportTime = new Date(
              Date.UTC(
                parseInt(year),
                parseInt(month) - 1,
                parseInt(day),
                parseInt(hour),
                parseInt(minute),
              ),
            );

            // Get only the report content (from SIGMET line to =)
            const reportStartIndex = lines.findIndex((line) =>
              line.includes('SIGMET'),
            );
            const reportEndIndex = lines.findIndex((line) =>
              line.endsWith('='),
            );

            if (reportStartIndex === -1 || reportEndIndex === -1) continue;

            const reportContent = lines
              .slice(reportStartIndex, reportEndIndex + 1)
              .join('\n');

            // Extract station/region identifier
            const stationId = this.extractStationId(reportContent);

            // Get station data to populate geom if stationId is found
            let geom = null;
            if (stationId && stationId !== 'UNKNOWN') {
              const station = await this.stationRepository.findOne({
                where: { station_id: stationId },
                select: ['geom'],
              });
              geom = station?.geom || null;
            }

            // Find a unique report time
            const reportTime = await this.findUniqueReportTime(
              'sigmet',
              baseReportTime,
            );

            if (!this.validationWindowService.shouldAccept('otherdata', reportTime, now)) {
              continue;
            }

            const report = this.otherDataRepository.create({
              type: 'sigmet',
              reportTime,
              rawText: reportContent,
              stationId,
              geom,
            });

            if (saveToDb) {
              // Save each report individually
              const savedReport = await this.otherDataRepository.save(report);
              await this.reportLogService.log({
                type: 'otherdata',
                subtype: 'sigmet',
                reportTime: savedReport.reportTime,
                rawText: savedReport.rawText,
                jsonData: savedReport as any,
                source: 'parse',
              });
              savedReports.push(savedReport);
            } else {
              // Just add to list without saving
              savedReports.push(report);
            }
          } catch {
            continue;
          }
        }
      }

      // Process AIRMET reports
      const airFiles = fs.readdirSync(this.airFolder).filter((file) => {
        const filePath = path.join(this.airFolder, file);
        return fs.statSync(filePath).isFile() && /^\d+$/.test(file);
      });

      for (const file of airFiles) {
        const filePath = path.join(this.airFolder, file);
        const content = fs.readFileSync(filePath, 'utf8');

        // Split content into individual reports by ZCZC
        const reportBlocks = content
          .split('ZCZC')
          .filter((block) => block.trim());

        for (const block of reportBlocks) {
          try {
            const lines = block
              .trim()
              .split('\n')
              .map((line) => line.trim())
              .filter((line) => line.length > 0);

            if (lines.length < 2) continue;

            // Find the line containing "AIRMET" and extract time
            const airmetLine = lines.find((line) => line.includes('AIRMET'));
            if (!airmetLine) continue;

            // Extract time from the AIRMET line (format: DDhhmm)
            const timeMatch = airmetLine.match(/\d{6}/);
            if (!timeMatch) continue;

            const timeCode = timeMatch[0];
            const day = timeCode.substring(0, 2);
            const hour = timeCode.substring(2, 4);
            const minute = timeCode.substring(4, 6);

            // Get year and month from the file name (format: YYMMDDHH)
            const year = '20' + file.substring(0, 2);
            const month = file.substring(2, 4);

            const baseReportTime = new Date(
              Date.UTC(
                parseInt(year),
                parseInt(month) - 1,
                parseInt(day),
                parseInt(hour),
                parseInt(minute),
              ),
            );

            // Get only the report content (from AIRMET line to =)
            const reportStartIndex = lines.findIndex((line) =>
              line.includes('AIRMET'),
            );
            const reportEndIndex = lines.findIndex((line) =>
              line.endsWith('='),
            );

            if (reportStartIndex === -1 || reportEndIndex === -1) continue;

            const reportContent = lines
              .slice(reportStartIndex, reportEndIndex + 1)
              .join('\n');

            // Extract station/region identifier
            const stationId = this.extractStationId(reportContent);

            // Get station data to populate geom if stationId is found
            let geom = null;
            if (stationId && stationId !== 'UNKNOWN') {
              const station = await this.stationRepository.findOne({
                where: { station_id: stationId },
                select: ['geom'],
              });
              geom = station?.geom || null;
            }

            // Find a unique report time
            const reportTime = await this.findUniqueReportTime(
              'airmet',
              baseReportTime,
            );

            if (!this.validationWindowService.shouldAccept('otherdata', reportTime, now)) {
              continue;
            }

            const report = this.otherDataRepository.create({
              type: 'airmet',
              reportTime,
              rawText: reportContent,
              stationId,
              geom,
            });

            if (saveToDb) {
              // Save each report individually
              const savedReport = await this.otherDataRepository.save(report);
              await this.reportLogService.log({
                type: 'otherdata',
                subtype: 'airmet',
                reportTime: savedReport.reportTime,
                rawText: savedReport.rawText,
                jsonData: savedReport as any,
                source: 'parse',
              });
              savedReports.push(savedReport);
            } else {
              // Just add to list without saving
              savedReports.push(report);
            }
          } catch {
            continue;
          }
        }
      }

      return savedReports;
    } catch (error) {
      throw error;
    }
  }

  async getLatestReport(type: string): Promise<OtherData | null> {
    return this.otherDataRepository.findOne({
      where: { type },
      order: { reportTime: 'DESC' },
    });
  }
}
