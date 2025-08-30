import { Injectable, NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { ReportLogService } from '../common/services/report-log.service';
import { ValidationWindowService } from '../common/services/validation-window.service';
import { Repository } from 'typeorm';
import { Pendag } from '../entities/pendag.entity';
import { CreatePendagDto } from '../dto/create-pendag.dto';
import { UpdatePendagDto } from '../dto/update-pendag.dto';
import { Station } from '../entities/station.entity';

@Injectable()
export class PendagService {
  private readonly pendagFolder = 'havabin/pendag';
  private lastProcessedFiles: Set<string> = new Set();
  constructor(
    @InjectRepository(Pendag)
    private pendagRepository: Repository<Pendag>,
    @InjectRepository(Station)
    private stationRepository: Repository<Station>,
      private readonly reportLogService: ReportLogService,
      private readonly validationWindowService: ValidationWindowService,
  ) {}

  // Parse pendag report files periodically
  @Cron(CronExpression.EVERY_10_MINUTES)
  async checkForNewPendagFiles() {
    const folderPath = path.resolve(__dirname, '../../', this.pendagFolder);
    if (!fs.existsSync(folderPath)) return;
    const files = fs.readdirSync(folderPath).filter((f) => /^\d+$/.test(f));
    const newFiles = files.filter((f) => !this.lastProcessedFiles.has(f));
    if (!newFiles.length) return;
    await this.parseAndSaveAllPendags();
    newFiles.forEach((f) => this.lastProcessedFiles.add(f));
  }

  async parseAndSaveAllPendags(saveToDb: boolean = true): Promise<Pendag[]> {
    const saved: Pendag[] = [];
    const now = Date.now();
    const folderPath = this.pendagFolder;
    if (!fs.existsSync(folderPath)) return saved;

    const files = fs.readdirSync(folderPath).filter((f) => /^\d+$/.test(f));
    for (const file of files) {
      const filePath = path.join(folderPath, file);
      const content = fs.readFileSync(filePath, 'utf8');
      // Creative simple PENDAG format: PENDAG <STATIONID> DDhhmmZ TEMP/TT REPORT ... =
      const blocks = content.split('ZCZC').filter((b) => b.trim());
      for (const block of blocks) {
        const lines = block
          .trim()
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter((l) => l.length > 0);
        const header = lines.find((l) => l.startsWith('PENDAG'));
        if (!header) continue;
        const parts = header.split(/\s+/);
        const stationId = parts[1];
        const stationNo = parseInt(stationId, 10);
        if (Number.isNaN(stationNo)) {
          // Skip blocks with non-numeric station identifiers
          continue;
        }
        const timeMatch = header.match(/(\d{6})Z/);
        if (!timeMatch) continue;
        const t = timeMatch[1];
        const day = parseInt(t.substring(0, 2));
        const hour = parseInt(t.substring(2, 4));
        const minute = parseInt(t.substring(4, 6));
        const year = '20' + file.substring(0, 2);
        const month = file.substring(2, 4);
        const reportDate = new Date(
          Date.UTC(parseInt(year), parseInt(month) - 1, day, hour, minute),
        );
        const tempMatch = header.match(/TEMP\/(\-?\d{1,2})/);
        const temperature = tempMatch ? parseInt(tempMatch[1]) : null;
        const endIdx = lines.findIndex((l) => l.endsWith('='));
        const raw =
          endIdx >= 0
            ? lines.slice(0, endIdx + 1).join('\n')
            : lines.join('\n');

        // Resolve station names if exists
        const station = await this.stationRepository.findOne({
          where: { station_no: stationNo },
        });

        if (!this.validationWindowService.shouldAccept('pendag', reportDate, now)) {
          continue;
        }

        const entity = this.pendagRepository.create({
          stationId: stationId,
          stationName: station?.station_name || null,
          stationNameFarsi: station?.station_name_farsi || null,
          temperature: temperature as any,
          otherdata: raw,
          reporttime: reportDate,
        });
        
        if (saveToDb) {
          const savedEntity = await this.pendagRepository.save(entity);
          await this.reportLogService.log({
            type: 'pendag',
            stationId: savedEntity.stationId,
            reportTime: savedEntity.reporttime,
            rawText: savedEntity.otherdata,
            jsonData: savedEntity as any,
            source: 'parse',
          });
          saved.push(savedEntity);
        } else {
          // Just add to list without saving
          saved.push(entity);
        }
      }
    }
    return saved;
  }

  async create(createPendagDto: CreatePendagDto, saveToDb: boolean = true): Promise<Pendag> {
    // Fetch station data from the station table
    const station = await this.stationRepository.findOne({
      where: { station_no: parseInt(createPendagDto.stationId) },
    });

    if (!station) {
      throw new NotFoundException(
        `Station with ID ${createPendagDto.stationId} not found`,
      );
    }

    // Create the pendag record with station data
    const pendag = this.pendagRepository.create({
      stationId: createPendagDto.stationId,
      stationName: station.station_name,
      stationNameFarsi: station.station_name_farsi,
      otherdata: createPendagDto.otherdata,
      temperature: createPendagDto.temperature,
      reporttime: createPendagDto.reporttime ? new Date(createPendagDto.reporttime) : new Date(),
    });

    if (saveToDb) {
      return await this.pendagRepository.save(pendag);
    } else {
      // Return the created entity without saving
      return pendag;
    }
  }

  async findAll(): Promise<Pendag[]> {
    return await this.pendagRepository.find();
  }

  async findOne(id: number): Promise<Pendag> {
    const pendag = await this.pendagRepository.findOne({
      where: { id },
    });

    if (!pendag) {
      throw new NotFoundException(`Pendag record with ID ${id} not found`);
    }

    return pendag;
  }

  async update(id: number, updatePendagDto: UpdatePendagDto, saveToDb: boolean = true): Promise<Pendag> {
    // Fetch the existing record
    const pendag = await this.pendagRepository.findOne({
      where: { id },
    });

    if (!pendag) {
      throw new NotFoundException(`Pendag record with ID ${id} not found`);
    }

    // If stationId is being updated, fetch new station data
    if (updatePendagDto.stationId) {
      const station = await this.stationRepository.findOne({
        where: { station_no: parseInt(updatePendagDto.stationId) },
      });

      if (!station) {
        throw new NotFoundException(
          `Station with ID ${updatePendagDto.stationId} not found`,
        );
      }

      // Update station name fields
      updatePendagDto.stationName = station.station_name;
      updatePendagDto.stationNameFarsi = station.station_name_farsi;
    }

    // Update the record
    Object.assign(pendag, updatePendagDto);
    if (saveToDb) {
      return await this.pendagRepository.save(pendag);
    } else {
      // Return the updated entity without saving
      return pendag;
    }
  }

  async remove(id: number, saveToDb: boolean = true): Promise<Pendag> {
    const pendag = await this.findOne(id);
    if (saveToDb) {
      await this.pendagRepository.remove(pendag);
    }
    return pendag;
  }
}
