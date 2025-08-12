import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Boltan } from '../entities/boltan.entity';
import { BoltanBackup } from '../entities/boltan-backup.entity';
import { CreateBoltanDto } from '../dto/create-boltan.dto';
import { Region } from '../entities/region.entity';

@Injectable()
export class BoltanService {
  constructor(
    @InjectRepository(Boltan)
    private boltanRepository: Repository<Boltan>,
    @InjectRepository(BoltanBackup)
    private boltanBackupRepository: Repository<BoltanBackup>,
    @InjectRepository(Region)
    private regionRepository: Repository<Region>,
  ) {}

  async getRegions(): Promise<Region[]> {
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

  async create(createBoltanDto: CreateBoltanDto): Promise<Boltan> {
    const boltan = this.boltanRepository.create({
      ...createBoltanDto,
      timestamp: new Date(),
      isActive: true,
      is_backup: false,
      backupDate: null,
    });
    const saved = await this.boltanRepository.save(boltan);
    // Save backup in the same table
    const backup = this.boltanRepository.create({
      ...saved,
      id: undefined, // Let DB assign new ID
      is_backup: true,
      backupDate: new Date(),
    });
    await this.boltanRepository.save(backup);
    return saved;
  }

  async findAll(): Promise<any[]> {
    const boltans = await this.boltanRepository.find({
      where: { is_backup: false },
    });
    const regions = await this.regionRepository.find({
      select: ['region_id', 'region_name_farsi'],
    });
    const regionMap = Object.fromEntries(
      regions.map((r) => [String(r.region_id), r.region_name_farsi]),
    );
    return boltans.map((boltan) => ({
      ...boltan,
      weather_data: boltan.weather_data
        ? Object.fromEntries(
            Object.entries(boltan.weather_data).map(([regionId, data]) => [
              regionMap[regionId] || regionId,
              data,
            ]),
          )
        : undefined,
    }));
  }

  async findOne(id: number): Promise<any> {
    const boltan = await this.boltanRepository.findOne({
      where: { id, is_backup: false },
    });
    if (!boltan) return null;
    const regions = await this.regionRepository.find({
      select: ['region_id', 'region_name_farsi'],
    });
    const regionMap = Object.fromEntries(
      regions.map((r) => [String(r.region_id), r.region_name_farsi]),
    );
    return {
      ...boltan,
      weather_data: boltan.weather_data
        ? Object.fromEntries(
            Object.entries(boltan.weather_data).map(([regionId, data]) => [
              regionMap[regionId] || regionId,
              data,
            ]),
          )
        : undefined,
    };
  }

  async update(
    id: number,
    updateBoltanDto: Partial<CreateBoltanDto>,
  ): Promise<Boltan> {
    await this.boltanRepository.update(id, updateBoltanDto);
    const updated = await this.boltanRepository.findOne({ where: { id } });
    if (updated) {
      // Save backup in the same table
      const backup = this.boltanRepository.create({
        ...updated,
        id: undefined, // Let DB assign new ID
        is_backup: true,
        backupDate: new Date(),
      });
      await this.boltanRepository.save(backup);
    }
    return updated;
  }

  async remove(id: number): Promise<void> {
    const boltan = await this.boltanRepository.findOne({ where: { id } });
    if (boltan) {
      // Create backup before deletion
      const backup = this.boltanBackupRepository.create({
        ...boltan,
        backupDate: new Date(),
      });
      await this.boltanBackupRepository.save(backup);
      await this.boltanRepository.delete(id);
    }
  }

  async createFromUploadedJson(fileJson: any): Promise<Boltan> {
    const dto: Partial<CreateBoltanDto> = {
      title_text: fileJson.title_text,
      current_date: fileJson.current_date,
      bolton_description: fileJson.bolton_description,
      forecast_officer: fileJson.forecast_officer,
      analysis_center_number: fileJson.analysis_center_number,
      weather_data: {},
    };

    const regions = await this.regionRepository.find({
      select: ['region_id', 'region_name_farsi'],
    });
    const farsiToId = Object.fromEntries(
      regions.map((r) => [r.region_name_farsi.trim(), String(r.region_id)]),
    );

    const inputWeather = fileJson.weather_data || {};
    for (const key of Object.keys(inputWeather)) {
      const mappedKey = farsiToId[key?.trim?.() || key] || key;
      (dto.weather_data as any)[mappedKey] = inputWeather[key];
    }

    return this.create(dto as CreateBoltanDto);
  }
}
