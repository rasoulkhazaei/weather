import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { Metar } from '../entities/metar.entity';
import { Tafor } from '../entities/tafor.entity';
import { Synop } from '../entities/synop.entity';
import { SynopLog } from '../entities/synop.log.entity';
import { Rafor } from '../entities/rafor.entity';
import { Warning } from '../entities/warning.entity';
import { OtherData } from '../entities/otherdata.entity';
import { Pendag } from '../entities/pendag.entity';
import { Region } from '../entities/region.entity';
import { Station } from '../entities/station.entity';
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

type ReportType =
  | 'metar'
  | 'tafor'
  | 'synop'
  | 'synop_log'
  | 'rafor'
  | 'warning'
  | 'otherdata'
  | 'pendag'
  | 'boltan'
  | 'fasha_boltan'
  | 'boltan_5d';

@Injectable()
export class UnifiedReportsService {
  constructor(
    // repos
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
    @InjectRepository(Region) private readonly regionRepo: Repository<Region>,
    @InjectRepository(Station)
    private readonly stationRepo: Repository<Station>,
    @InjectRepository(Boltan) private readonly boltanRepo: Repository<Boltan>,
    @InjectRepository(FashaBoltan)
    private readonly fashaBoltanRepo: Repository<FashaBoltan>,
    @InjectRepository(Boltan5D)
    private readonly boltan5dRepo: Repository<Boltan5D>,
    // services
    private readonly metarService: MetarService,
    private readonly synopService: SynopService,
    private readonly boltanService: BoltanService,
    private readonly fashaBoltanService: FashaBoltanService,
  ) {}

  private parseDateRange(start?: string, end?: string) {
    return Between(
      start ? new Date(start) : new Date(0),
      end ? new Date(end) : new Date(),
    );
  }

  async lookupAll(params: {
    types?: string;
    stationId?: string;
    regionId?: string;
    start?: string;
    end?: string;
    limit?: number;
    historicSynop?: boolean;
  }) {
    const types: ReportType[] = (
      params.types ||
      'metar,tafor,synop,rafor,warning,otherdata,pendag,boltan,fasha_boltan,boltan_5d'
    )
      .split(',')
      .map((t) => t.trim() as ReportType);
    const out: Record<string, any[]> = {};

    const limit = params.limit || 100;
    const timeRange =
      params.start || params.end
        ? this.parseDateRange(params.start, params.end)
        : undefined;

    if (types.includes('metar')) {
      const where: any = {};
      if (params.stationId) where.stationId = params.stationId;
      if (timeRange) where.reportTime = timeRange;
      out.metar = await this.metarRepo.find({
        where,
        order: { reportTime: 'DESC' },
        take: limit,
      });
    }
    if (types.includes('tafor')) {
      const where: any = {};
      if (params.stationId) where.stationId = params.stationId;
      if (timeRange) where.reportTime = timeRange;
      out.tafor = await this.taforRepo.find({
        where,
        order: { reportTime: 'DESC' },
        take: limit,
      });
    }
    if (types.includes('synop')) {
      const where: any = {};
      if (params.stationId) where.station_id = Number(params.stationId);
      if (timeRange) where.timestamp = timeRange;
      const repo = params.historicSynop ? this.synopLogRepo : this.synopRepo;
      out.synop = await repo.find({
        where,
        order: { timestamp: 'DESC' },
        take: limit,
      });
    }
    if (types.includes('rafor')) {
      const where: any = {};
      if (params.regionId) where.regionid = params.regionId;
      if (timeRange) where.reportTime = timeRange;
      const list = await this.raforRepo.find({
        where,
        order: { reportTime: 'DESC' },
        take: limit,
      });
      if (list.length) {
        const regions = await this.regionRepo.find({
          select: ['region_id', 'region_name_farsi'],
        });
        const rmap = Object.fromEntries(
          regions.map((r) => [String(r.region_id), r.region_name_farsi]),
        );
        out.rafor = list.map((r) => ({
          ...r,
          regionNameFarsi: rmap[r.regionid] || r.regionid,
        }));
      } else out.rafor = list;
    }
    if (types.includes('warning')) {
      const where: any = {};
      if (params.stationId) where.stations = params.stationId;
      if (timeRange) where.reportTime = timeRange;
      out.warning = await this.warningRepo.find({
        where,
        order: { reportTime: 'DESC' },
        take: limit,
      });
    }
    if (types.includes('otherdata')) {
      const where: any = {};
      if (timeRange) where.reportTime = timeRange;
      out.otherdata = await this.otherDataRepo.find({
        where,
        order: { reportTime: 'DESC' },
        take: limit,
      });
    }
    if (types.includes('pendag')) {
      const where: any = {};
      if (params.stationId) where.stationId = params.stationId;
      if (timeRange) where.reporttime = timeRange;
      out.pendag = await this.pendagRepo.find({
        where,
        order: { reporttime: 'DESC' },
        take: limit,
      });
    }
    if (types.includes('boltan')) {
      const list = await this.boltanRepo.find({ where: { is_backup: false } });
      const regions = await this.regionRepo.find({
        select: ['region_id', 'region_name_farsi'],
      });
      const rmap = Object.fromEntries(
        regions.map((r) => [String(r.region_id), r.region_name_farsi]),
      );
      out.boltan = list.map((b) => ({
        ...b,
        weather_data: b.weather_data
          ? Object.fromEntries(
              Object.entries(b.weather_data).map(([rid, data]) => [
                rmap[rid] || rid,
                data,
              ]),
            )
          : undefined,
      }));
    }
    if (types.includes('fasha_boltan')) {
      const list = await this.fashaBoltanRepo.find({
        where: { is_backup: false },
      });
      const regions = await this.regionRepo.find({
        select: ['region_id', 'region_name_farsi'],
      });
      const rmap = Object.fromEntries(
        regions.map((r) => [String(r.region_id), r.region_name_farsi]),
      );
      out.fasha_boltan = list.map((b) => ({
        ...b,
        weather_data: b.weather_data
          ? Object.fromEntries(
              Object.entries(b.weather_data).map(([rid, data]) => [
                rmap[rid] || rid,
                data,
              ]),
            )
          : undefined,
      }));
    }
    if (types.includes('boltan_5d')) {
      const list = await this.boltan5dRepo.find({
        where: { is_backup: false },
      });
      const regions = await this.regionRepo.find({
        select: ['region_id', 'region_name_farsi'],
      });
      const rmap = Object.fromEntries(
        regions.map((r) => [String(r.region_id), r.region_name_farsi]),
      );
      out.boltan_5d = list.map((b) => ({
        ...b,
        weather_data: b.weather_data
          ? Object.fromEntries(
              Object.entries(b.weather_data).map(([rid, data]) => [
                rmap[rid] || rid,
                data,
              ]),
            )
          : undefined,
      }));
    }

    return out;
  }

  async upload(body: { type: ReportType; payload: any }) {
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
          if (parsed) saved.push(await this.metarRepo.save(parsed as any));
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
            await this.synopService.saveSynopData(data);
            saved.push(data);
          }
        }
        return saved;
      }
      case 'boltan': {
        const dto = payload as CreateBoltanDto;
        return this.boltanService.create(dto);
      }
      case 'fasha_boltan': {
        const dto = payload as CreateFashaBoltanDto;
        return this.fashaBoltanService.create(dto);
      }
      case 'boltan_5d': {
        const dto = payload as CreateBoltan5dDto;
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

