import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Metar } from '../entities/metar.entity';

@Injectable()
export class ReportService {
  constructor(
    @InjectRepository(Metar)
    private readonly metarRepository: Repository<Metar>,
  ) {}
  // Get All Reports (Real Time Data)
  async findAll(): Promise<Metar[]> {
    return await this.metarRepository.find();
  }

  // Get Report by id (Real Time Data)
  async findByStationId(stationId: string): Promise<Metar[]> {
    const metars = await this.metarRepository.find({
      where: { stationId: ILike(stationId) },
    });
    if (!metars || metars.length === 0) {
      throw new NotFoundException(`گزارش با این شناسه یافت نشد!`);
    }
    return metars;
  }
}
