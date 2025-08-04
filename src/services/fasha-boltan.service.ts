import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FashaBoltan } from '../entities/fasha-boltan.entity';
import { FashaBoltanBackup } from '../entities/fasha-boltan-backup.entity';
import { CreateFashaBoltanDto } from '../dto/create-fasha-boltan.dto';
import { Region } from '../entities/region.entity';

@Injectable()
export class FashaBoltanService {
  constructor(
    @InjectRepository(FashaBoltan)
    private fashaBoltanRepository: Repository<FashaBoltan>,
    @InjectRepository(FashaBoltanBackup)
    private fashaBoltanBackupRepository: Repository<FashaBoltanBackup>,
    @InjectRepository(Region)
    private regionRepository: Repository<Region>
  ) {}

  async create(createFashaBoltanDto: CreateFashaBoltanDto): Promise<FashaBoltan> {
    const fashaBoltan = this.fashaBoltanRepository.create({
      ...createFashaBoltanDto,
      timestamp: new Date(),
      isActive: true,
      is_backup: false,
      backupDate: null
    });
    const saved = await this.fashaBoltanRepository.save(fashaBoltan);
    // Save backup in the same table
    const backup = this.fashaBoltanRepository.create({
      ...saved,
      id: undefined, // Let DB assign new ID
      is_backup: true,
      backupDate: new Date()
    });
    await this.fashaBoltanRepository.save(backup);
    return saved;
  }

  async findAll(): Promise<any[]> {
    const fashaBoltans = await this.fashaBoltanRepository.find({ where: { is_backup: false } });
    const regions = await this.regionRepository.find({ select: ['region_id', 'region_name_farsi'] });
    const regionMap = Object.fromEntries(regions.map(r => [String(r.region_id), r.region_name_farsi]));
    
    return fashaBoltans.map(fashaBoltan => ({
      ...fashaBoltan,
      weather_data: fashaBoltan.weather_data
        ? Object.fromEntries(
            Object.entries(fashaBoltan.weather_data).map(([regionId, data]) => [
              regionMap[regionId] || regionId, 
              data
            ])
          )
        : undefined
    }));
  }

  async findOne(id: number): Promise<any> {
    const fashaBoltan = await this.fashaBoltanRepository.findOne({ where: { id, is_backup: false } });
    if (!fashaBoltan) return null;
    
    const regions = await this.regionRepository.find({ select: ['region_id', 'region_name_farsi'] });
    const regionMap = Object.fromEntries(regions.map(r => [String(r.region_id), r.region_name_farsi]));
    
    return {
      ...fashaBoltan,
      weather_data: fashaBoltan.weather_data
        ? Object.fromEntries(
            Object.entries(fashaBoltan.weather_data).map(([regionId, data]) => [
              regionMap[regionId] || regionId, 
              data
            ])
          )
        : undefined
    };
  }

  async update(id: number, updateFashaBoltanDto: Partial<CreateFashaBoltanDto>): Promise<FashaBoltan> {
    await this.fashaBoltanRepository.update(id, updateFashaBoltanDto);
    const updated = await this.fashaBoltanRepository.findOne({ where: { id } });
    if (updated) {
      // Save backup in the same table
      const backup = this.fashaBoltanRepository.create({
        ...updated,
        id: undefined, // Let DB assign new ID
        is_backup: true,
        backupDate: new Date()
      });
      await this.fashaBoltanRepository.save(backup);
    }
    return updated;
  }

  async remove(id: number): Promise<void> {
    const fashaBoltan = await this.fashaBoltanRepository.findOne({ where: { id } });
    if (fashaBoltan) {
      // Create backup before deletion
      const backup = this.fashaBoltanBackupRepository.create({
        ...fashaBoltan,
        backupDate: new Date()
      });
      await this.fashaBoltanBackupRepository.save(backup);
      await this.fashaBoltanRepository.delete(id);
    }
  }
}