import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OtherData } from '../entities/otherdata.entity';
import * as fs from 'fs';
import * as path from 'path';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ConfigService } from '@nestjs/config';
import { Report } from '../entities/report.entity';
import { PeriodReport } from '../entities/period-report.entity';

@Injectable()
export class OtherDataService {
    private readonly sigFolder = 'havabin/sig';
    private readonly airFolder = 'havabin/air';
    private lastProcessedFiles: Set<string> = new Set();

    constructor(
        @InjectRepository(OtherData)
        private otherDataRepository: Repository<OtherData>,
        private configService: ConfigService, // Inject ConfigService
        @InjectRepository(Report)
        private reportRepository: Repository<Report>,
        @InjectRepository(PeriodReport)
        private periodReportRepository: Repository<PeriodReport>,
    ) {
        // Start the initial parsing
        this.parseAndSaveAllReports();
    }

    @Cron(CronExpression.EVERY_10_MINUTES)
    async checkForNewReports() {
        const sigFolderPath = path.resolve(__dirname, '../../', this.sigFolder);
        const airFolderPath = path.resolve(__dirname, '../../', this.airFolder);
        
        const sigFiles = fs.readdirSync(sigFolderPath).filter(file => /^\d+$/.test(file));
        const airFiles = fs.readdirSync(airFolderPath).filter(file => /^\d+$/.test(file));
        
        const newFiles = [...sigFiles, ...airFiles].filter(file => !this.lastProcessedFiles.has(file));
        
        if (newFiles.length > 0) {
            await this.parseAndSaveAllReports();
            newFiles.forEach(file => this.lastProcessedFiles.add(file));
        }
    }

    private async findUniqueReportTime(type: string, baseTime: Date): Promise<Date> {
        let currentTime = baseTime;
        let counter = 1;
        
        while (true) {
            const existing = await this.otherDataRepository.findOne({
                where: { type, reportTime: currentTime }
            });
            
            if (!existing) {
                return currentTime;
            }
            
            // Add one second to the time for each duplicate
            currentTime = new Date(baseTime.getTime() + (counter * 1000));
            counter++;
        }
    }

    async parseAndSaveAllReports(): Promise<OtherData[]> {
        const savedReports: OtherData[] = [];
        const validCheck = String(this.configService.get('OTHERDATA_VALID_CHECK')).toLowerCase() === 'true';
        const validationTime = Number(this.configService.get('OTHERDATA_VALIDATION_TIME')) || 3600;
        const now = Date.now();

        try {
            // Process SIGMET reports
            const sigFiles = fs.readdirSync(this.sigFolder)
                .filter(file => {
                    const filePath = path.join(this.sigFolder, file);
                    return fs.statSync(filePath).isFile() && /^\d+$/.test(file);
                });

            for (const file of sigFiles) {
                const filePath = path.join(this.sigFolder, file);
                const content = fs.readFileSync(filePath, 'utf8');

                // Split content into individual reports by ZCZC
                const reportBlocks = content.split('ZCZC').filter(block => block.trim());

                for (const block of reportBlocks) {
                    try {
                        const lines = block.trim()
                            .split('\n')
                            .map(line => line.trim())
                            .filter(line => line.length > 0);

                        if (lines.length < 2) continue;

                        // Find the line containing "SIGMET" and extract time
                        const sigmetLine = lines.find(line => line.includes('SIGMET'));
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
                            parseInt(year),
                            parseInt(month) - 1,
                            parseInt(day),
                            parseInt(hour),
                            parseInt(minute)
                        );

                        // Get only the report content (from SIGMET line to =)
                        const reportStartIndex = lines.findIndex(line => line.includes('SIGMET'));
                        const reportEndIndex = lines.findIndex(line => line.endsWith('='));
                        
                        if (reportStartIndex === -1 || reportEndIndex === -1) continue;

                        const reportContent = lines.slice(reportStartIndex, reportEndIndex + 1).join('\n');

                        // Find a unique report time
                        const reportTime = await this.findUniqueReportTime('sigmet', baseReportTime);

                        // VALID_CHECK logic for SIGMET
                        const reportTimeMs = reportTime.getTime();
                        if (validCheck) {
                          const diffSeconds = Math.abs(now - reportTimeMs) / 1000;
                          if (diffSeconds > validationTime) {
                            fs.appendFileSync(path.join(this.sigFolder, 'skipped.log'), `[${new Date().toISOString()}] [SKIP] SIGMET outside validation window: reportTime ${reportTime.toISOString()}, reason: outside validation window (${validationTime}s)\n`);
                            continue;
                          } else {
                            fs.appendFileSync(path.join(this.sigFolder, 'skipped.log'), `[${new Date().toISOString()}] [SAVE] SIGMET within validation window: reportTime: ${reportTime.toISOString()}\n`);
                          }
                        } else {
                          fs.appendFileSync(path.join(this.sigFolder, 'skipped.log'), `[${new Date().toISOString()}] [SAVE] (validCheck=false) Saving SIGMET: reportTime: ${reportTime.toISOString()}\n`);
                        }

                        // For SIGMET
                        const reportEntity = this.reportRepository.create({
                            stationId: undefined,
                            reportTime,
                            rawText: reportContent,
                            type: 'sigmet',
                        });
                        await this.reportRepository.save(reportEntity);
                        await this.periodReportRepository.delete({ stationId: undefined, type: 'sigmet' });
                        const periodReport = this.periodReportRepository.create({
                            stationId: undefined,
                            reportTime,
                            type: 'sigmet',
                        });
                        await this.periodReportRepository.save(periodReport);

                        const report = this.otherDataRepository.create({
                            type: 'sigmet',
                            reportTime,
                            rawText: reportContent,
                        });

                        // Save each report individually
                        const savedReport = await this.otherDataRepository.save(report);
                        savedReports.push(savedReport);
                    } catch (error) {
                        continue;
                    }
                }
            }

            // Process AIRMET reports
            const airFiles = fs.readdirSync(this.airFolder)
                .filter(file => {
                    const filePath = path.join(this.airFolder, file);
                    return fs.statSync(filePath).isFile() && /^\d+$/.test(file);
                });

            for (const file of airFiles) {
                const filePath = path.join(this.airFolder, file);
                const content = fs.readFileSync(filePath, 'utf8');

                // Split content into individual reports by ZCZC
                const reportBlocks = content.split('ZCZC').filter(block => block.trim());

                for (const block of reportBlocks) {
                    try {
                        const lines = block.trim()
                            .split('\n')
                            .map(line => line.trim())
                            .filter(line => line.length > 0);

                        if (lines.length < 2) continue;

                        // Find the line containing "AIRMET" and extract time
                        const airmetLine = lines.find(line => line.includes('AIRMET'));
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
                            parseInt(year),
                            parseInt(month) - 1,
                            parseInt(day),
                            parseInt(hour),
                            parseInt(minute)
                        );

                        // Get only the report content (from AIRMET line to =)
                        const reportStartIndex = lines.findIndex(line => line.includes('AIRMET'));
                        const reportEndIndex = lines.findIndex(line => line.endsWith('='));
                        
                        if (reportStartIndex === -1 || reportEndIndex === -1) continue;

                        const reportContent = lines.slice(reportStartIndex, reportEndIndex + 1).join('\n');

                        // Find a unique report time
                        const reportTime = await this.findUniqueReportTime('airmet', baseReportTime);

                        // VALID_CHECK logic for AIRMET
                        const reportTimeMsAir = reportTime.getTime();
                        if (validCheck) {
                          const diffSeconds = Math.abs(now - reportTimeMsAir) / 1000;
                          if (diffSeconds > validationTime) {
                            fs.appendFileSync(path.join(this.airFolder, 'skipped.log'), `[${new Date().toISOString()}] [SKIP] AIRMET outside validation window: reportTime ${reportTime.toISOString()}, reason: outside validation window (${validationTime}s)\n`);
                            continue;
                          } else {
                            fs.appendFileSync(path.join(this.airFolder, 'skipped.log'), `[${new Date().toISOString()}] [SAVE] AIRMET within validation window: reportTime: ${reportTime.toISOString()}\n`);
                          }
                        } else {
                          fs.appendFileSync(path.join(this.airFolder, 'skipped.log'), `[${new Date().toISOString()}] [SAVE] (validCheck=false) Saving AIRMET: reportTime: ${reportTime.toISOString()}\n`);
                        }

                        // For AIRMET
                        const reportEntityAir = this.reportRepository.create({
                            stationId: undefined,
                            reportTime,
                            rawText: reportContent,
                            type: 'airmet',
                        });
                        await this.reportRepository.save(reportEntityAir);
                        await this.periodReportRepository.delete({ stationId: undefined, type: 'airmet' });
                        const periodReportAir = this.periodReportRepository.create({
                            stationId: undefined,
                            reportTime,
                            type: 'airmet',
                        });
                        await this.periodReportRepository.save(periodReportAir);

                        const report = this.otherDataRepository.create({
                            type: 'airmet',
                            reportTime,
                            rawText: reportContent,
                        });

                        // Save each report individually
                        const savedReport = await this.otherDataRepository.save(report);
                        savedReports.push(savedReport);
                    } catch (error) {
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