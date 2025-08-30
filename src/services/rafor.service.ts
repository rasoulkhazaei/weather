import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ReportLogService } from '../common/services/report-log.service';
import { ValidationWindowService } from '../common/services/validation-window.service';
import { Repository } from 'typeorm';
import { Rafor } from '../entities/rafor.entity';
import * as fs from 'fs';
import * as path from 'path';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class RaforService {
  private readonly raforFolder = 'havabin/raf';
  private lastProcessedFiles: Set<string> = new Set();

  constructor(
    @InjectRepository(Rafor)
    private raforRepository: Repository<Rafor>,
      private readonly reportLogService: ReportLogService,
      private readonly validationWindowService: ValidationWindowService,
  ) {
    // Start the initial parsing
    this.parseAndSaveAllRafors();
  }

  @Cron(CronExpression.EVERY_10_MINUTES)
  async checkForNewRafors() {
    const raforFolderPath = path.resolve(__dirname, '../../', this.raforFolder);
    const raforFiles = fs
      .readdirSync(raforFolderPath)
      .filter((file) => /^\d+$/.test(file));

    const newFiles = raforFiles.filter(
      (file) => !this.lastProcessedFiles.has(file),
    );

    if (newFiles.length > 0) {
      await this.parseAndSaveAllRafors();
      newFiles.forEach((file) => this.lastProcessedFiles.add(file));
    }
  }

  async parseAndSaveAllRafors(saveToDb: boolean = true): Promise<Rafor[]> {
    const rafors: Rafor[] = [];
    const seen = new Set<string>(); // type_number_time for deduplication
    const now = Date.now();

    try {
      const files = fs.readdirSync(this.raforFolder).filter((file) => {
        const filePath = path.join(this.raforFolder, file);
        return fs.statSync(filePath).isFile() && /^\d+$/.test(file);
      });

      for (const file of files) {
        const filePath = path.join(this.raforFolder, file);
        const content = fs.readFileSync(filePath, 'utf8');

        // Split content into individual RAFORs by ZCZC
        const raforBlocks = content
          .split('ZCZC')
          .filter((block) => block.trim());

        for (const block of raforBlocks) {
          try {
            const lines = block
              .trim()
              .split('\n')
              .map((line) => line.trim())
              .filter((line) => line.length > 0);

            if (lines.length < 2) continue;

            // Find the line containing "ARFOR" and extract time
            const arforLine = lines.find((line) => line.includes('ARFOR'));
            if (!arforLine) continue;

            // Extract time from the ARFOR line (format: DDhhmm)
            const timeMatch = arforLine.match(/\d{6}/);
            if (!timeMatch) continue;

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

            // Get only the report content (from ARFOR line to =)
            const reportStartIndex = lines.findIndex((line) =>
              line.includes('ARFOR'),
            );
            const reportEndIndex = lines.findIndex((line) =>
              line.endsWith('='),
            );

            if (reportStartIndex === -1 || reportEndIndex === -1) continue;

            const reportContent = lines
              .slice(reportStartIndex, reportEndIndex + 1)
              .join('\n');

            // Extract region ID from the first line after ARFOR
            const regionLine = lines[reportStartIndex + 1];
            const regionId = regionLine.split(' ')[0];

            // Check for duplicates using type, number, and time
            const key = `rafor_${regionId}_${reportTime.toISOString()}`;
            if (seen.has(key)) continue;
            seen.add(key);

            const rafor = this.raforRepository.create({
              reportTime,
              rawtext: reportContent,
              regionid: regionId,
            });

            if (!this.validationWindowService.shouldAccept('rafor', reportTime, now)) {
              continue;
            }

            rafors.push(rafor);
          } catch {
            continue;
          }
        }
      }

      if (rafors.length > 0 && saveToDb) {
        const saved = await this.raforRepository.save(rafors);
        for (const r of saved) {
          await this.reportLogService.log({
            type: 'rafor',
            regionId: r.regionid,
            reportTime: r.reportTime,
            rawText: r.rawtext,
            jsonData: r as any,
            source: 'parse',
          });
        }
      }

      return rafors;
    } catch (error) {
      throw error;
    }
  }

  async getLatestRaforForRegion(regionid: string): Promise<Rafor | null> {
    return this.raforRepository.findOne({
      where: { regionid },
      order: { reportTime: 'DESC' },
    });
  }
}
