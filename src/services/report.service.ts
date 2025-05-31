import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Report } from '../entities/report.entity';

@Injectable()
export class ReportService {
  constructor(
    @InjectRepository(Report)
    private readonly reportRepository: Repository<Report>,
  ) {}
  // Get All Reports (Real Time Data)
  async findAll(): Promise<Report[]> {
    return await this.reportRepository.find();
  }

  // Get Report by id (Real Time Data)
  async findByStationId(stationId: string): Promise<Report[]> {
    const report = this.reportRepository.find({
      where: { stationId: ILike(stationId) },
    });
    if (!report) {
      throw new NotFoundException(`گزارش با این شناسه یافت نشد!`);
    }
    return report;
  }
}
