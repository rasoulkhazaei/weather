import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateRegionDto } from '../dto/create-region.dto';
import { UpdateRegionDto } from '../dto/update-region.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Region } from '../entities/region.entity';
import { Repository } from 'typeorm';
import * as path from 'path';
import * as fs from 'fs';

@Injectable()
export class RegionsService {
  constructor(
    @InjectRepository(Region)
    private readonly regionRepository: Repository<Region>,
  ) {}

  // Create a new region
  async create(createRegionDto: CreateRegionDto, saveToDb: boolean = true): Promise<Region> {
    const { uuid, ...regionData } = createRegionDto;

    const region = this.regionRepository.create({
      ...regionData,
    });

    // Handling the GeoJSON file from temp if uuid is provided
    if (uuid) {
      const tempDir = path.join(process.cwd(), 'src', 'temp');
      let filePath = path.join(tempDir, `${uuid}.geojson`);
      if (!fs.existsSync(filePath)) {
        filePath = path.join(tempDir, `${uuid}.geo.json`);
      }
      if (!fs.existsSync(filePath)) {
        filePath = path.join(tempDir, `${uuid}.json`);
      }
      if (!fs.existsSync(filePath)) {
        throw new BadRequestException('فایل GeoJSON یافت نشد');
      }

      try {
        const fileContent = await fs.promises.readFile(filePath, 'utf-8');
        const geojson = JSON.parse(fileContent);
        const geometry = geojson.features[0].geometry;
        const properties = geojson.features[0].properties;

        region.geom_polygon = geometry;
        region.properties = properties;
      } catch (error) {
        console.error('Error reading GeoJSON file:', error);
        throw new BadRequestException('خطا در خواندن فایل GeoJSON');
      }
    }
    // Defining a condition: Region exist or not by it's id
    const existRegionId = await this.regionRepository.findOne({
      where: {
        region_id: createRegionDto.region_id,
      },
    });

    // Defining a condition: Region exist or not by it's name
    const existRegionName = await this.regionRepository.findOne({
      where: {
        region_name: createRegionDto.region_name,
      },
    });

    // Defining a condition: Region exist or not by it's farsi name
    const existRegionNameFarsi = await this.regionRepository.findOne({
      where: {
        region_name_farsi: createRegionDto.region_name_farsi,
      },
    });

    // Check Region is already exist or not
    if (existRegionId) {
      throw new BadRequestException('ناحیه با این شناسه از قبل وجود دارد');
    }
    if (existRegionName) {
      throw new BadRequestException('ناحیه با این نام از قبل وجود دارد');
    }
    if (existRegionNameFarsi) {
      throw new BadRequestException('ناحیه با این نام فارسی از قبل وجود دارد');
    }
    // If the inputed region is new:
    if (saveToDb) {
      return await this.regionRepository.save(region);
    } else {
      // Return the created entity without saving
      return region;
    }
  }

  // Get all regions
  async findAll(): Promise<Region[]> {
    return await this.regionRepository.find();
  }

  // Get a region by id
  async findOne(region_id: number): Promise<Region> {
    const region = await this.regionRepository.findOne({
      where: { region_id },
    });
    if (!region) {
      throw new NotFoundException('منطقه یافت نشد');
    }
    return region;
  }

  // Update a region by id
  async update(
    region_id: number,
    updateRegionDto: UpdateRegionDto,
    saveToDb: boolean = true,
  ): Promise<Region> {
    const region = await this.regionRepository.findOne({
      where: { region_id },
    });

    if (!region) {
      throw new NotFoundException('منطقه یافت نشد');
    }

    const isRegionChanged = Object.keys(updateRegionDto).some(
      (key) => region[key] !== updateRegionDto[key],
    );

    if (!isRegionChanged) {
      throw new BadRequestException('هیچ تغییری در منطقه ایجاد نشده است');
    }

    if (updateRegionDto.hasOwnProperty('region_id')) {
      throw new BadRequestException('نمیتوانید شناسه منطقه را تغییر دهید');
    }

    Object.assign(region, updateRegionDto);
    if (saveToDb) {
      return await this.regionRepository.save(region);
    } else {
      // Return the updated entity without saving
      return region;
    }
  }

  // Delete a region by id (Soft Delete)
  async remove(region_id: number, saveToDb: boolean = true): Promise<Region> {
    const region = await this.regionRepository.findOne({
      where: { region_id },
    });
    if (!region) {
      throw new NotFoundException('منطقه یافت نشد');
    }
    if (saveToDb) {
      return await this.regionRepository.remove(region);
    } else {
      // Return the region without actually deleting
      return region;
    }
  }

  // Find all regions by region_type (from these: "پدافندی","هواشناسی","استان")
  async findByRegionType(region_type: string): Promise<Region[]> {
    const regions = await this.regionRepository.find({
      where: { region_type },
    });
    const regionEnum = ['پدافندی', 'هواشناسی', 'استان'];
    if (!regionEnum.includes(region_type)) {
      throw new BadRequestException('نوع منطقه معتبر نیست');
    }
    if (!regions || regions.length === 0) {
      throw new NotFoundException('منطقه یافت نشد');
    }
    return regions;
  }
}
