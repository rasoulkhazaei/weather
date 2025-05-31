import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateStationDto } from '../dto/create-station.dto';
import { UpdateStationDto } from '../dto/update-station.dto';
import { Station } from '../entities/station.entity';

@Injectable()
export class StationService {
  constructor(
    @InjectRepository(Station)
    private readonly stationRepository: Repository<Station>,
  ) {}

  // Create a new station
  async create(createStationDto: CreateStationDto): Promise<Station> {
    const station = this.stationRepository.create(createStationDto);

    // Defining a condition :station exist or not by it's id
    const existStationId = await this.stationRepository.findOne({
      where: {
        stationid: createStationDto.stationid,
      },
    });

    // Defining a condition : station exist or not by it's no
    const existStationNo = await this.stationRepository.findOne({
      where: {
        stationno: createStationDto.stationno,
      },
    });

    // checking exist conditions
    if (existStationId) {
      throw new BadRequestException('ایستگاه با این شناسه از قبل وجود دارد');
    }
    if (existStationNo) {
      throw new BadRequestException('ایستگاه با این شماره از قبل وجود دارد');
    }
    // if the inputed station data is new:
    return await this.stationRepository.save(station);
  }

  // Get all stations
  async findAll(): Promise<Station[]> {
    return await this.stationRepository.find();
  }

  // Get a single station by stationno
  async findOne(stationno: number): Promise<Station> {
    const station = await this.stationRepository.findOne({
      where: { stationno },
    });
    if (!station) {
      throw new NotFoundException('ایستگاه یافت نشد');
    }
    return station;
  }

  // Update a station by stationno
  async update(
    stationno: number,
    updateStationDto: UpdateStationDto,
  ): Promise<Station> {
    const station = await this.stationRepository.findOne({
      where: { stationno },
    });
    if (!station) {
      throw new NotFoundException('ایستگاه یافت نشد');
    }
    if (updateStationDto.hasOwnProperty('stationid')) {
      throw new BadRequestException('نمیتوانید شناسه ایستگاه را تغییر دهید');
    }
    if (updateStationDto.hasOwnProperty('stationno')) {
      throw new BadRequestException('نمیتوانید شماره ایستگاه را تغییر دهید');
    }
    Object.assign(station, updateStationDto);
    return await this.stationRepository.save(station);
  }

  // Delete a station by stationno
  async remove(stationno: number): Promise<Station> {
    const station = await this.stationRepository.findOne({
      where: { stationno },
    });
    if (!station) {
      throw new NotFoundException('ایستگاه یافت نشد');
    }
    return await this.stationRepository.remove(station);
  }
}
