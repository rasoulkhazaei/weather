import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReportLog } from '../../entities/report-log.entity';

export type ReportLogPayload = Partial<ReportLog> & { type: string };

@Injectable()
export class ReportLogService {
  constructor(
    @InjectRepository(ReportLog)
    private readonly repo: Repository<ReportLog>,
  ) {}

  async log(payload: ReportLogPayload): Promise<ReportLog> {
    const entity = this.repo.create({ ...payload });
    return this.repo.save(entity);
  }
}



