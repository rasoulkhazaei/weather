import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Metar } from '../entities/metar.entity';
import { Tafor } from '../entities/tafor.entity';
import { Synop } from '../entities/synop.entity';
import { SynopLog } from '../entities/synop.log.entity';
import { Rafor } from '../entities/rafor.entity';
import { Warning } from '../entities/warning.entity';
import { OtherData } from '../entities/otherdata.entity';
import { Pendag } from '../entities/pendag.entity';
import { Boltan } from '../entities/boltan.entity';
import { FashaBoltan } from '../entities/fasha-boltan.entity';
import { Boltan5D } from '../entities/boltan-5d.entity';
import { MetarService } from './metar.service';
import { SynopService } from './synop.service';
import { BoltanService } from './boltan.service';
import { FashaBoltanService } from './fasha-boltan.service';
import { CreateBoltanDto } from '../dto/create-boltan.dto';
import { CreateFashaBoltanDto } from '../dto/create-fasha-boltan.dto';
import { CreateBoltan5dDto } from '../dto/create-boltan-5d.dto';
import { ReportType } from './reports-lookup.service';

@Injectable()
export class ReportsUploadService {
  constructor(
    @InjectRepository(Metar) private readonly metarRepo: Repository<Metar>,
    @InjectRepository(Tafor) private readonly taforRepo: Repository<Tafor>,
    @InjectRepository(Synop) private readonly synopRepo: Repository<Synop>,
    @InjectRepository(SynopLog)
    private readonly synopLogRepo: Repository<SynopLog>,
    @InjectRepository(Rafor) private readonly raforRepo: Repository<Rafor>,
    @InjectRepository(Warning)
    private readonly warningRepo: Repository<Warning>,
    @InjectRepository(OtherData)
    private readonly otherDataRepo: Repository<OtherData>,
    @InjectRepository(Pendag) private readonly pendagRepo: Repository<Pendag>,
    @InjectRepository(Boltan) private readonly boltanRepo: Repository<Boltan>,
    @InjectRepository(FashaBoltan)
    private readonly fashaBoltanRepo: Repository<FashaBoltan>,
    @InjectRepository(Boltan5D)
    private readonly boltan5dRepo: Repository<Boltan5D>,
    private readonly metarService: MetarService,
    private readonly synopService: SynopService,
    private readonly boltanService: BoltanService,
    private readonly fashaBoltanService: FashaBoltanService,
  ) {}

  async upload(body: { type: ReportType; payload: any; persist?: boolean }) {
    const { type, payload } = body || ({} as any);
    if (!type) throw new BadRequestException('type is required');
    switch (type) {
      case 'metar': {
        const lines: string[] = payload?.lines;
        if (!Array.isArray(lines) || !lines.length)
          throw new BadRequestException('lines required');
        const now = Math.floor(Date.now() / 1000);
        const saved = [] as any[];
        for (const line of lines) {
          const parsed = await this.metarService.parseMetarLine(
            line.trim(),
            now,
          );
          if (parsed)
            saved.push(
              body.persist === false
                ? parsed
                : await this.metarRepo.save(parsed as any),
            );
        }
        return saved;
      }
      case 'synop': {
        const codes: string[] = payload?.codes;
        if (!Array.isArray(codes) || !codes.length)
          throw new BadRequestException('codes required');
        const saved = [] as any[];
        for (const code of codes) {
          const data = await this.synopService.decodeSynop(code);
          if (data) {
            if (body.persist === false) {
              saved.push(data);
            } else {
              await this.synopService.saveSynopData(data);
              saved.push(data);
            }
          }
        }
        return saved;
      }
      case 'boltan': {
        const dto = payload as CreateBoltanDto;
        return body.persist === false ? dto : this.boltanService.create(dto);
      }
      case 'fasha_boltan': {
        const dto = payload as CreateFashaBoltanDto;
        return body.persist === false
          ? dto
          : this.fashaBoltanService.create(dto);
      }
      case 'boltan_5d': {
        const dto = payload as CreateBoltan5dDto;
        if (body.persist === false) return dto;
        return this.boltan5dRepo.save(
          this.boltan5dRepo.create({
            ...dto,
            timestamp: new Date(),
            isActive: true,
            is_backup: false,
            backupDate: null,
          }),
        );
      }
      case 'tafor':
      case 'rafor':
      case 'otherdata':
      case 'warning':
      case 'pendag':
        // For now accept blocks and return count; can be extended to persist via respective services
        return {
          accepted: Array.isArray(payload?.blocks) ? payload.blocks.length : 0,
        };
      default:
        throw new BadRequestException('Unsupported type');
    }
  }
}
