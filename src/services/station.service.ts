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
  async create(createStationDto: CreateStationDto, saveToDb: boolean = true): Promise<Station> {
    const station = this.stationRepository.create(createStationDto);

    // Defining a condition :station exist or not by it's id
    const existStationId = await this.stationRepository.findOne({
      where: {
        station_id: createStationDto.station_id,
      },
    });

    // Defining a condition : station exist or not by it's no
    const existStationNo = await this.stationRepository.findOne({
      where: {
        station_no: createStationDto.station_no,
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
    if (saveToDb) {
      return await this.stationRepository.save(station);
    } else {
      // Return the created entity without saving
      return station;
    }
  }

  // Create many stations
  async createMany(dtos: CreateStationDto[], saveToDb = true) {
    return Promise.all(dtos.map((dto) => this.create(dto, saveToDb)));
  }

  // Get all stations
  async findAll(): Promise<Station[]> {
    return await this.stationRepository.find();
  }

  // Get a single station by stationno
  async findOne(station_no: number): Promise<Station> {
    const station = await this.stationRepository.findOne({
      where: { station_no },
    });
    if (!station) {
      throw new NotFoundException('ایستگاه یافت نشد');
    }
    return station;
  }

  // Get station_no List
  async getStationNoList(): Promise<Station[]> {
    const stationNoList = await this.stationRepository.find({
      select: ['station_no'],
    });
    return stationNoList;
  }

  // Update a station by stationno
  async update(
    station_no: number,
    updateStationDto: UpdateStationDto,
    saveToDb: boolean = true,
  ): Promise<Station> {
    const station = await this.stationRepository.findOne({
      where: { station_no },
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
    if (saveToDb) {
      return await this.stationRepository.save(station);
    } else {
      // Return the updated entity without saving
      return station;
    }
  }

  // Delete a station by stationno
  async remove(station_no: number, saveToDb: boolean = true): Promise<Station> {
    const station = await this.stationRepository.findOne({
      where: { station_no },
    });
    if (!station) {
      throw new NotFoundException('ایستگاه یافت نشد');
    }
    if (saveToDb) {
      return await this.stationRepository.remove(station);
    } else {
      // Return the station without actually deleting
      return station;
    }
  }
}
