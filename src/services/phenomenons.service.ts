import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CreatePhenomenonDto } from '../dto/create-phenomenon.dto';
import { UpdatePhenomenonDto } from '../dto/update-phenomenon.dto';
import { Phenomenon } from '../entities/phenomenon.entity';

@Injectable()
export class PhenomenonsService {
  constructor(
    @InjectRepository(Phenomenon)
    private readonly phenomenonRepository: Repository<Phenomenon>,
  ) {}

  // Create a new phenomenon
  async create(createPhenomenonDto: CreatePhenomenonDto): Promise<Phenomenon> {
    const phenomenon = this.phenomenonRepository.create(createPhenomenonDto);

    // Condition to check exists by phid1
    const existPhid1 = await this.phenomenonRepository.findOne({
      where: { phid1: createPhenomenonDto.phid1 },
    });
    // Condition to check exists by phid2
    const existPhid2 = await this.phenomenonRepository.findOne({
      where: { phid2: createPhenomenonDto.phid2 },
    });
    // Checking exist conditions
    if (existPhid1) {
      throw new BadRequestException('phid1 از قبل وجود دارد');
    }
    if (existPhid2) {
      throw new BadRequestException('phid2 از قبل وجود دارد');
    }
    return await this.phenomenonRepository.save(phenomenon);
  }

  // Find all phenomenons
  async findAll(): Promise<Phenomenon[]> {
    return await this.phenomenonRepository.find();
  }

  // Find a phenomenon by phid2
  async findOne(phid2: number): Promise<Phenomenon> {
    const phenomenon = await this.phenomenonRepository.findOne({
      where: { phid2: phid2 },
    });
    if (!phenomenon) {
      throw new NotFoundException('پدیده‌ای با این شناسه عددی وجود ندارد');
    }
    return phenomenon;
  }

  // Update a phenomenon by phid2
  async update(
    phid2: number,
    updatePhenomenonDto: UpdatePhenomenonDto,
  ): Promise<Phenomenon> {
    const phenomenon = await this.phenomenonRepository.findOne({
      where: { phid2: phid2 },
    });
    if (!phenomenon) {
      throw new NotFoundException('پدیده‌ای با این شناسه عددی وجود ندارد');
    }
    if ('phid1' in updatePhenomenonDto) {
      throw new BadRequestException('phid1 قابل تغییر نیست');
    }
    if ('phid2' in updatePhenomenonDto) {
      throw new BadRequestException('phid2 قابل تغییر نیست');
    }
    Object.assign(phenomenon, updatePhenomenonDto);
    return await this.phenomenonRepository.save(phenomenon);
  }
  // Remove a phenomenon by id
  async remove(phid2: number): Promise<Phenomenon> {
    const phenomenon = await this.phenomenonRepository.findOne({
      where: { phid2: phid2 },
    });
    if (!phenomenon) {
      throw new NotFoundException('پدیده‌ای با این شناسه عددی وجود ندارد');
    }
    return await this.phenomenonRepository.remove(phenomenon);
  }
}
