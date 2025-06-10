import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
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
    ) {
        // Start the initial parsing
        this.parseAndSaveAllWarnings();
    }

    @Cron(CronExpression.EVERY_10_MINUTES)
    async checkForNewWarnings() {
        const warningFolderPath = path.resolve(__dirname, '../../havabin/warn');
        const warningFiles = fs.readdirSync(warningFolderPath).filter(file => /^\d+$/.test(file));
        
        const newFiles = warningFiles.filter(file => !this.lastProcessedFiles.has(file));
        
        if (newFiles.length > 0) {
            await this.parseAndSaveAllWarnings();
            newFiles.forEach(file => this.lastProcessedFiles.add(file));
        }
    }

    async parseAndSaveAllWarnings(): Promise<Warning[]> {
        const warnings: Warning[] = [];

        try {
            const files = fs.readdirSync(this.warningFolder);

            for (const file of files) {
                const filePath = path.join(this.warningFolder, file);
                const content = fs.readFileSync(filePath, 'utf8');

                // Split content into individual warnings by ZCZC
                const warningBlocks = content.split('ZCZC').filter(block => block.trim());

                for (const block of warningBlocks) {
                    try {
                        // Split into lines and filter out empty lines
                        const lines = block.trim()
                            .split('\n')
                            .map(line => line.trim())
                            .filter(line => line.length > 0);

                        if (lines.length < 2) {
                            continue;
                        }

                        // Find the line containing "WARNING" and extract the station ID
                        const warningLine = lines.find(line => line.includes('WARNING'));
                        if (!warningLine) {
                            continue;
                        }

                        // Extract station ID (the text before "WARNING")
                        const stationId = warningLine.split('WARNING')[0].trim();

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
                            parseInt(year),
                            parseInt(month) - 1,
                            parseInt(day),
                            parseInt(hour),
                            parseInt(minute)
                        );

                        // Get only the warning content (from WARNING line to =)
                        const warningStartIndex = lines.findIndex(line => line.includes('WARNING'));
                        const warningEndIndex = lines.findIndex(line => line.endsWith('='));
                        
                        if (warningStartIndex === -1 || warningEndIndex === -1) {
                            continue;
                        }

                        const warningContent = lines.slice(warningStartIndex, warningEndIndex + 1).join('\n');

                        const warning = this.warningRepository.create({
                            reportTime,
                            stationId: stationId,
                            rawText: warningContent,
                        });

                        warnings.push(warning);
                    } catch (error) {
                        continue;
                    }
                }
            }

            if (warnings.length > 0) {
                await this.warningRepository.save(warnings);
            }

            return warnings;
        } catch (error) {
            throw error;
        }
    }

    async getLatestWarning(stationId: string): Promise<Warning | null> {
        return this.warningRepository.findOne({
            where: { stationId: stationId },
            order: { reportTime: 'DESC' },
        });
    }
} 