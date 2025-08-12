import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Boltan5D } from '../entities/boltan-5d.entity';
import { CreateBoltan5dDto } from '../dto/create-boltan-5d.dto';
import { Region } from '../entities/region.entity';

@Injectable()
export class Boltan5dService {
  constructor(
    @InjectRepository(Boltan5D)
    private readonly boltan5dRepository: Repository<Boltan5D>,
    @InjectRepository(Region)
    private readonly regionRepository: Repository<Region>,
  ) {}

  async create(dto: CreateBoltan5dDto): Promise<Boltan5D> {
    const entity = this.boltan5dRepository.create({
      ...dto,
      timestamp: new Date(),
      isActive: true,
      is_backup: false,
      backupDate: null,
    });
    const saved = await this.boltan5dRepository.save(entity);
    const backup = this.boltan5dRepository.create({
      ...saved,
      id: undefined,
      is_backup: true,
      backupDate: new Date(),
    });
    await this.boltan5dRepository.save(backup);
    return saved;
  }

  async findAll(): Promise<any[]> {
    const list = await this.boltan5dRepository.find({
      where: { is_backup: false },
    });
    const regions = await this.regionRepository.find({
      select: ['region_id', 'region_name_farsi'],
    });
    const regionMap = Object.fromEntries(
      regions.map((r) => [String(r.region_id), r.region_name_farsi]),
    );
    return list.map((item) => ({
      ...item,
      weather_data: item.weather_data
        ? Object.fromEntries(
            Object.entries(item.weather_data).map(([regionId, data]) => [
              regionMap[regionId] || regionId,
              data,
            ]),
          )
        : undefined,
    }));
  }

  async findOne(id: number): Promise<any> {
    const item = await this.boltan5dRepository.findOne({
      where: { id, is_backup: false },
    });
    if (!item) return null;
    const regions = await this.regionRepository.find({
      select: ['region_id', 'region_name_farsi'],
    });
    const regionMap = Object.fromEntries(
      regions.map((r) => [String(r.region_id), r.region_name_farsi]),
    );
    return {
      ...item,
      weather_data: item.weather_data
        ? Object.fromEntries(
            Object.entries(item.weather_data).map(([regionId, data]) => [
              regionMap[regionId] || regionId,
              data,
            ]),
          )
        : undefined,
    };
  }

  async update(id: number, dto: Partial<CreateBoltan5dDto>): Promise<Boltan5D> {
    await this.boltan5dRepository.update(id, dto);
    const updated = await this.boltan5dRepository.findOne({ where: { id } });
    if (updated) {
      const backup = this.boltan5dRepository.create({
        ...updated,
        id: undefined,
        is_backup: true,
        backupDate: new Date(),
      });
      await this.boltan5dRepository.save(backup);
    }
    return updated;
  }

  async remove(id: number): Promise<void> {
    const existing = await this.boltan5dRepository.findOne({ where: { id } });
    if (existing) {
      const backup = this.boltan5dRepository.create({
        ...existing,
        id: undefined,
        is_backup: true,
        backupDate: new Date(),
      });
      await this.boltan5dRepository.save(backup);
      await this.boltan5dRepository.delete(id);
    }
  }

  async getRegions() {
    return this.regionRepository.find({
      select: ['region_id', 'region_name', 'region_name_farsi', 'region_type'],
    });
  }

  async lookupRegionsByFarsiName(
    query: string,
  ): Promise<{ region_id: number; region_name_farsi: string }[]> {
    const regions = await this.regionRepository
      .createQueryBuilder('region')
      .select([
        'region.region_id as region_id',
        'region.region_name_farsi as region_name_farsi',
      ])
      .where('region.region_name_farsi ILIKE :q', { q: `%${query}%` })
      .limit(50)
      .getRawMany();
    return regions;
  }
}
