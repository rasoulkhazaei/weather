import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tafor } from '../entities/tafor.entity';
import * as fs from 'fs';
import * as path from 'path';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ConfigService } from '@nestjs/config';
import { Report } from '../entities/report.entity';
import { PeriodReport } from '../entities/period-report.entity';

@Injectable()
export class TaforService {
    private readonly taforFolder = 'havabin/taf';
    private lastProcessedFiles: Set<string> = new Set();

    constructor(
        @InjectRepository(Tafor)
        private taforRepository: Repository<Tafor>,
        private configService: ConfigService, // Inject ConfigService
        @InjectRepository(Report)
        private reportRepository: Repository<Report>,
        @InjectRepository(PeriodReport)
        private periodReportRepository: Repository<PeriodReport>,
    ) {
        // Start the initial parsing
        this.parseAndSaveAllTafors();
    }

    @Cron(CronExpression.EVERY_10_MINUTES)
    async checkForNewTafors() {
        const taforFolderPath = path.resolve(__dirname, '../../', this.taforFolder);
        const taforFiles = fs.readdirSync(taforFolderPath).filter(file => /^\d+$/.test(file));
        const newFiles = taforFiles.filter(file => !this.lastProcessedFiles.has(file));
        
        if (newFiles.length > 0) {
            await this.parseAndSaveAllTafors();
            newFiles.forEach(file => this.lastProcessedFiles.add(file));
        }
    }

    async parseAndSaveAllTafors(): Promise<Tafor[]> {
        try {
            const parsedTafors: Tafor[] = [];
            const validCheck = String(this.configService.get('TAFOR_VALID_CHECK')).toLowerCase() === 'true';
            const validationTime = Number(this.configService.get('TAFOR_VALIDATION_TIME')) || 3600;
            const now = Date.now();
            const files = fs.readdirSync(this.taforFolder)
                .filter(file => {
                    const filePath = path.join(this.taforFolder, file);
                    return fs.statSync(filePath).isFile() && /^\d+$/.test(file);
                });

            for (const file of files) {
                const filePath = path.join(this.taforFolder, file);
                const content = fs.readFileSync(filePath, 'utf8');

                // Split content into blocks by ZCZC
                const blocks = content.split('ZCZC').filter(block => block.trim());

                for (const block of blocks) {
                    try {
                        const lines = block.trim()
                            .split('\n')
                            .map(line => line.trim())
                            .filter(line => line.length > 0);

                        if (lines.length < 2) continue;

                        // Skip the header line (FTIR31 OIII 100500)
                        const tafLines = lines.filter(line => line.startsWith('TAF'));

                        for (const tafLine of tafLines) {
                            // Extract time from the TAF line (format: DDhhmmZ)
                            const timeMatch = tafLine.match(/(\d{6})Z/);
                            if (!timeMatch) continue;
                            
                            const timeCode = timeMatch[1];
                            const day = timeCode.substring(0, 2);
                            const hour = timeCode.substring(2, 4);
                            const minute = timeCode.substring(4, 6);
                            
                            // Get year and month from the file name (format: YYMMDDHH)
                            const year = '20' + file.substring(0, 2);
                            const month = file.substring(2, 4);
                            
                            const reportDate = new Date(
                                parseInt(year),
                                parseInt(month) - 1,
                                parseInt(day),
                                parseInt(hour),
                                parseInt(minute)
                            );

                            // Extract station ID from the TAF line
                            const stationId = tafLine.split(' ')[1];

                            // Get the full TAF report
                            const reportStartIndex = lines.indexOf(tafLine);
                            let reportEndIndex = lines.findIndex((line, index) => 
                                index > reportStartIndex && line.endsWith('=')
                            );
                            
                            if (reportEndIndex === -1) continue;

                            const report = lines.slice(reportStartIndex, reportEndIndex + 1).join('\n');
                            
                            const tafor = new Tafor();
                            tafor.stationId = stationId;
                            tafor.reportTime = reportDate;
                            tafor.rawText = report;

                            // VALID_CHECK logic
                            const reportTimeMs = reportDate.getTime();
                            if (validCheck) {
                              const diffSeconds = Math.abs(now - reportTimeMs) / 1000;
                              if (diffSeconds > validationTime) {
                                fs.appendFileSync(path.join(this.taforFolder, 'skipped.log'), `[${new Date().toISOString()}] [SKIP] TAFOR outside validation window: reportTime ${reportDate.toISOString()}, reason: outside validation window (${validationTime}s)\n`);
                                continue;
                              } else {
                                fs.appendFileSync(path.join(this.taforFolder, 'skipped.log'), `[${new Date().toISOString()}] [SAVE] TAFOR within validation window: reportTime: ${reportDate.toISOString()}\n`);
                              }
                            } else {
                              fs.appendFileSync(path.join(this.taforFolder, 'skipped.log'), `[${new Date().toISOString()}] [SAVE] (validCheck=false) Saving TAFOR: reportTime: ${reportDate.toISOString()}\n`);
                            }

                            try {
                                const savedTafor = await this.taforRepository.save(tafor);
                                parsedTafors.push(savedTafor);
                            } catch (error) {
                                continue;
                            }

                            // Save to Report (append-only)
                            const reportEntity = this.reportRepository.create({
                                stationId,
                                reportTime: reportDate,
                                rawText: report,
                                type: 'tafor',
                            });
                            await this.reportRepository.save(reportEntity);
                            // Upsert to PeriodReport (delete old, insert new)
                            await this.periodReportRepository.delete({ stationId, type: 'tafor' });
                            const periodReport = this.periodReportRepository.create({
                                stationId,
                                reportTime: reportDate,
                                type: 'tafor',
                            });
                            await this.periodReportRepository.save(periodReport);
                        }
                    } catch (error) {
                        continue;
                    }
                }
            }

            return parsedTafors;
        } catch (error) {
            throw error;
        }
    }

    async getLatestTaforForStation(stationId: string): Promise<Tafor | null> {
        return await this.taforRepository.findOne({
            where: { stationId },
            order: { reportTime: 'DESC' },
        });
    }
} 