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

  private parseJsonColumns(metar: Metar): Metar {
    if (metar.phenomenons && typeof metar.phenomenons === 'string') {
      try {
        metar.phenomenons = JSON.parse(metar.phenomenons);
      } catch (e) {
        metar.phenomenons = '[]';
      }
    }

    if (metar.clouds && typeof metar.clouds === 'string') {
      try {
        metar.clouds = JSON.parse(metar.clouds);
      } catch (e) {
        metar.clouds = '[]';
      }
    }

    // Convert pressure back to decimal for display
    if (metar.pressure !== null) {
      metar.pressure = Number((metar.pressure / 100).toFixed(2));
    }

    return metar;
  }

  // Get All Reports (Real Time Data)
  async findAll(): Promise<Metar[]> {
    const metars = await this.metarRepository.find();
    return metars.map(metar => this.parseJsonColumns(metar));
  }

  // Get Report by id (Real Time Data)
  async findByStationId(stationId: string): Promise<Metar[]> {
    const metars = await this.metarRepository.find({
      where: { stationId: ILike(stationId) },
    });
    if (!metars || metars.length === 0) {
      throw new NotFoundException(`گزارش با این شناسه یافت نشد!`);
    }
    return metars.map(metar => this.parseJsonColumns(metar));
  }
}
