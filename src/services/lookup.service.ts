import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Metar } from '../entities/metar.entity';
import { Tafor } from '../entities/tafor.entity';
import { Synop } from '../entities/synop.entity';
import { SynopLog } from '../entities/synop.log.entity';
import { Rafor } from '../entities/rafor.entity';
import { Warning } from '../entities/warning.entity';
import { OtherData } from '../entities/otherdata.entity';
import { Pendag } from '../entities/pendag.entity';

@Injectable()
export class LookupService {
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
    @InjectRepository(Pendag)
    private readonly pendagRepo: Repository<Pendag>,
  ) {}

  async lookupMetar(params: {
    stationId?: string;
    start?: string;
    end?: string;
    limit?: number;
  }) {
    const where: any = {};
    if (params.stationId) where.stationId = params.stationId;
    if (params.start || params.end) {
      where.reportTime = Between(
        params.start ? new Date(params.start) : new Date(0),
        params.end ? new Date(params.end) : new Date(),
      );
    }
    const results = await this.metarRepo.find({
      where,
      order: { reportTime: 'DESC' },
      take: params.limit || 100,
    });
    return results;
  }

  async lookupTafor(params: {
    stationId?: string;
    start?: string;
    end?: string;
    limit?: number;
  }) {
    const where: any = {};
    if (params.stationId) where.stationId = params.stationId;
    if (params.start || params.end) {
      where.reportTime = Between(
        params.start ? new Date(params.start) : new Date(0),
        params.end ? new Date(params.end) : new Date(),
      );
    }
    return this.taforRepo.find({
      where,
      order: { reportTime: 'DESC' },
      take: params.limit || 100,
    });
  }

  async lookupSynop(params: {
    stationId?: number;
    start?: string;
    end?: string;
    limit?: number;
    historic?: boolean;
  }) {
    const where: any = {};
    if (params.stationId) where.station_id = params.stationId;
    if (params.start || params.end) {
      where.timestamp = Between(
        params.start ? new Date(params.start) : new Date(0),
        params.end ? new Date(params.end) : new Date(),
      );
    }
    const repo = params.historic ? this.synopLogRepo : this.synopRepo;
    return repo.find({
      where,
      order: { timestamp: 'DESC' },
      take: params.limit || 100,
    });
  }

  async lookupRafor(params: {
    regionId?: string;
    start?: string;
    end?: string;
    limit?: number;
  }) {
    const where: any = {};
    if (params.regionId) where.regionid = params.regionId;
    if (params.start || params.end) {
      where.reportTime = Between(
        params.start ? new Date(params.start) : new Date(0),
        params.end ? new Date(params.end) : new Date(),
      );
    }
    return this.raforRepo.find({
      where,
      order: { reportTime: 'DESC' },
      take: params.limit || 100,
    });
  }

  async lookupWarning(params: {
    stationId?: string;
    start?: string;
    end?: string;
    limit?: number;
  }) {
    const where: any = {};
    if (params.stationId) where.stations = params.stationId;
    if (params.start || params.end) {
      where.reportTime = Between(
        params.start ? new Date(params.start) : new Date(0),
        params.end ? new Date(params.end) : new Date(),
      );
    }
    return this.warningRepo.find({
      where,
      order: { reportTime: 'DESC' },
      take: params.limit || 100,
    });
  }

  async lookupOtherData(params: {
    type?: string;
    start?: string;
    end?: string;
    limit?: number;
  }) {
    const where: any = {};
    if (params.type) where.type = params.type;
    if (params.start || params.end) {
      where.reportTime = Between(
        params.start ? new Date(params.start) : new Date(0),
        params.end ? new Date(params.end) : new Date(),
      );
    }
    return this.otherDataRepo.find({
      where,
      order: { reportTime: 'DESC' },
      take: params.limit || 100,
    });
  }

  async lookupPendag(params: {
    stationId?: string;
    start?: string;
    end?: string;
    limit?: number;
  }) {
    const where: any = {};
    if (params.stationId) where.stationId = params.stationId;
    if (params.start || params.end) {
      where.reporttime = Between(
        params.start ? new Date(params.start) : new Date(0),
        params.end ? new Date(params.end) : new Date(),
      );
    }
    return this.pendagRepo.find({
      where,
      order: { reporttime: 'DESC' },
      take: params.limit || 100,
    });
  }
}
