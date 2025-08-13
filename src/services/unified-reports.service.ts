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
import { ReportLogService } from '../common/services/report-log.service';

export const REPORT_TYPES = [
  'metar',
  'tafor',
  'synop',
  'synop_log',
  'rafor',
  'warning',
  'otherdata',
  'pendag',
  'boltan',
  'fasha_boltan',
  'boltan_5d',
] as const;
export type ReportType = (typeof REPORT_TYPES)[number];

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
    private readonly reportLogService: ReportLogService,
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

  async uploadFromFile({
    type,
    persist,
    file,
  }: {
    type?: ReportType;
    persist?: boolean;
    file: Express.Multer.File;
  }) {
    if (!file) throw new BadRequestException('file required');
    if (!type)
      throw new BadRequestException('type is required for file upload');
    const content = file.buffer.toString('utf8');

    const buildDate = (day: number, hour: number, minute: number): Date => {
      const now = new Date();
      const y = now.getUTCFullYear();
      const m = now.getUTCMonth();
      return new Date(Date.UTC(y, m, day, hour, minute));
    };

    if (type === 'metar') {
      const lines = content
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.startsWith('METAR'));
      const out: any[] = [];
      for (const line of lines) {
        const match = line.match(/(\d{6})Z/);
        const ts = match
          ? buildDate(
              parseInt(match[1].substring(0, 2)),
              parseInt(match[1].substring(2, 4)),
              parseInt(match[1].substring(4, 6)),
            )
          : new Date();
        const parsed = await this.metarService.parseMetarLine(
          line,
          Math.floor(ts.getTime() / 1000),
        );
        if (parsed) {
          const saved =
            persist === false ? (parsed as any) : await this.metarRepo.save(parsed as any);
          await this.reportLogService.log({
            type: 'metar',
            stationId: saved.stationId,
            reportTime: saved.reportTime,
            rawText: saved.rawText,
            jsonData: saved,
            source: 'upload-file',
          });
          out.push(saved);
        }
      }
      return out;
    }
    if (type === 'synop') {
      const codes = content
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0);
      const saved = await this.upload({ type: 'synop', payload: { codes }, persist });
      for (const s of saved as any[]) {
        if (s) {
          await this.reportLogService.log({
            type: 'synop',
            stationId: String(s.station_id),
            reportTime: s.timestamp,
            rawText: s.raw_text,
            jsonData: s,
            source: 'upload-file',
          });
        }
      }
      return saved;
    }
    if (type === 'tafor') {
      const blocks = content.split('ZCZC').map((b) => b.trim()).filter(Boolean);
      const saved: any[] = [];
      for (const block of blocks) {
        const lines = block
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);
        const tafLine = lines.find((l) => l.startsWith('TAF'));
        if (!tafLine) continue;
        const m = tafLine.match(/(\d{6})Z/);
        if (!m) continue;
        const day = parseInt(m[1].substring(0, 2));
        const hour = parseInt(m[1].substring(2, 4));
        const minute = parseInt(m[1].substring(4, 6));
        const reportDate = buildDate(day, hour, minute);
        const stationId = tafLine.split(' ')[1];
        const startIndex = lines.indexOf(tafLine);
        const endIndex = lines.findIndex((ln, i) => i > startIndex && ln.endsWith('='));
        const raw = (endIndex === -1 ? lines : lines.slice(startIndex, endIndex + 1)).join('\n');
        const entity = new Tafor();
        entity.stationId = stationId;
        entity.reportTime = reportDate;
        entity.rawText = raw;
        const savedEntity = persist === false ? entity : await this.taforRepo.save(entity);
        await this.reportLogService.log({
          type: 'tafor',
          stationId: savedEntity.stationId,
          reportTime: savedEntity.reportTime,
          rawText: savedEntity.rawText,
          jsonData: savedEntity as any,
          source: 'upload-file',
        });
        saved.push(savedEntity);
      }
      return saved;
    }
    if (type === 'rafor') {
      const blocks = content.split('ZCZC').map((b) => b.trim()).filter(Boolean);
      const out: any[] = [];
      for (const block of blocks) {
        const lines = block
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);
        const arforLine = lines.find((l) => l.includes('ARFOR'));
        if (!arforLine) continue;
        const m = arforLine.match(/(\d{6})/);
        if (!m) continue;
        const day = parseInt(m[1].substring(0, 2));
        const hour = parseInt(m[1].substring(2, 4));
        const minute = parseInt(m[1].substring(4, 6));
        const reportTime = buildDate(day, hour, minute);
        const startIndex = lines.findIndex((l) => l.includes('ARFOR'));
        const endIndex = lines.findIndex((ln, i) => i > startIndex && ln.endsWith('='));
        const raw = (endIndex === -1 ? lines : lines.slice(startIndex, endIndex + 1)).join('\n');
        const regionLine = lines[startIndex + 1] || '';
        const regionId = (regionLine.split(' ')[0] || '').trim();
        if (!regionId) continue;
        const entity = this.raforRepo.create({ regionid: regionId, reportTime, rawtext: raw });
        const savedEntity = persist === false ? entity : await this.raforRepo.save(entity);
        await this.reportLogService.log({
          type: 'rafor',
          regionId: savedEntity.regionid,
          reportTime: savedEntity.reportTime,
          rawText: savedEntity.rawtext,
          jsonData: savedEntity as any,
          source: 'upload-file',
        });
        out.push(savedEntity);
      }
      return out;
    }
    if (type === 'otherdata') {
      const blocks = content.split('ZCZC').map((b) => b.trim()).filter(Boolean);
      const out: any[] = [];
      for (const block of blocks) {
        const lines = block
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);
        const headerLine = lines.find((l) => l.includes('SIGMET') || l.includes('AIRMET'));
        if (!headerLine) continue;
        const m = headerLine.match(/(\d{6})/);
        if (!m) continue;
        const day = parseInt(m[1].substring(0, 2));
        const hour = parseInt(m[1].substring(2, 4));
        const minute = parseInt(m[1].substring(4, 6));
        const reportTime = buildDate(day, hour, minute);
        const startIndex = lines.findIndex((l) => l.includes('SIGMET') || l.includes('AIRMET'));
        const endIndex = lines.findIndex((ln, i) => i > startIndex && ln.endsWith('='));
        const raw = (endIndex === -1 ? lines : lines.slice(startIndex, endIndex + 1)).join('\n');
        const entity = this.otherDataRepo.create({ type: headerLine.includes('SIGMET') ? 'sigmet' : 'airmet', reportTime, rawText: raw });
        const savedEntity = persist === false ? entity : await this.otherDataRepo.save(entity);
        await this.reportLogService.log({
          type: 'otherdata',
          subtype: headerLine.includes('SIGMET') ? 'sigmet' : 'airmet',
          reportTime: savedEntity.reportTime,
          rawText: savedEntity.rawText,
          jsonData: savedEntity as any,
          source: 'upload-file',
        });
        out.push(savedEntity);
      }
      return out;
    }
    if (type === 'warning') {
      // Reuse the same parsing logic as the original service to match behavior
      const warnings = await (async () => {
        const blocks = content.split('ZCZC').map((b) => b.trim()).filter(Boolean);
        const out: Warning[] = [] as any;
        for (const block of blocks) {
          const lines = block
            .trim()
            .split('\n')
            .map((line) => line.trim())
            .filter((line) => line.length > 0);
          if (lines.length < 2) continue;
          const warningLine = lines.find((line) => line.includes('WARNING'));
          if (!warningLine) continue;
          const timeMatch = warningLine.match(/\d{6}/);
          if (!timeMatch) continue;
          const t = timeMatch[0];
          const day = t.substring(0, 2);
          const hour = t.substring(2, 4);
          const minute = t.substring(4, 6);
          // Use current year/month as we don't have file name context
          const reportTime = buildDate(Number(day), Number(hour), Number(minute));
          const overLines = lines.filter((line) => line.includes('OVER'));
          if (!overLines.length) continue;
          const parts = overLines[overLines.length - 1].split('OVER');
          const stationsPart = (parts.slice(1)[0] || '').trim();
          const allStations = stationsPart.split(',').flatMap((sp) =>
            sp.includes('AND') ? sp.split('AND').map((p) => p.trim()) : sp.trim(),
          );
          const stations = [
            ...new Set(
              allStations
                .filter((s) => s && s !== 'AND')
                .map((s) => s.replace('=', '').trim()),
            ),
          ].join(',');
          if (!stations) continue;
          const validLine = lines.find((line) => line.includes('VALID'));
          const validMatch = validLine?.match(/VALID\s+\d{6}\/(\d{6})/);
          let validTime = reportTime;
          if (validMatch) {
            const v = validMatch[1];
            validTime = buildDate(
              Number(v.substring(0, 2)),
              Number(v.substring(2, 4)),
              Number(v.substring(4, 6)),
            );
          }
          const warningStartIndex = lines.findIndex((line) =>
            line.includes('WARNING'),
          );
          const warningEndIndex = lines.findIndex((line) => line.endsWith('='));
          if (warningStartIndex === -1 || warningEndIndex === -1) continue;
          const warningContent = lines
            .slice(warningStartIndex, warningEndIndex + 1)
            .join('\n');
          const entity = this.warningRepo.create({
            reportTime,
            stations,
            rawText: warningContent,
            validTime,
          });
          out.push(
            persist === false ? (entity as any) : await this.warningRepo.save(entity),
          );
        }
        return out;
      })();
      return warnings;
    }
    if (type === 'pendag') {
      const blocks = content.split('ZCZC').map((b) => b.trim()).filter(Boolean);
      const out: any[] = [];
      for (const block of blocks) {
        const lines = block
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);
        const header = lines.find((l) => l.startsWith('PENDAG'));
        if (!header) continue;
        const parts = header.split(/\s+/);
        const stationId = parts[1];
        const tm = header.match(/(\d{6})Z/);
        if (!tm) continue;
        const day = parseInt(tm[1].substring(0, 2));
        const hour = parseInt(tm[1].substring(2, 4));
        const minute = parseInt(tm[1].substring(4, 6));
        const reportDate = buildDate(day, hour, minute);
        const tempMatch = header.match(/TEMP\/(\-?\d{1,2})/);
        const temperature = tempMatch ? parseInt(tempMatch[1]) : null;
        const endIdx = lines.findIndex((l) => l.endsWith('='));
        const raw = (endIdx >= 0 ? lines.slice(0, endIdx + 1) : lines).join('\n');
        const entity = this.pendagRepo.create({
          stationId: stationId,
          stationName: null,
          stationNameFarsi: null,
          temperature: temperature as any,
          otherdata: raw,
          reporttime: reportDate,
        });
        const savedEntity = persist === false ? entity : await this.pendagRepo.save(entity);
        await this.reportLogService.log({
          type: 'pendag',
          stationId: savedEntity.stationId,
          reportTime: savedEntity.reporttime,
          rawText: savedEntity.otherdata,
          jsonData: savedEntity as any,
          source: 'upload-file',
        });
        out.push(savedEntity);
      }
      return out;
    }
    throw new BadRequestException('Unsupported or missing type for file upload');
  }
}
