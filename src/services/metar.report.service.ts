import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Metar } from '../entities/metar.entity';

@Injectable()
export class MetarReportService {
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

  // Get Column List
  async getAllColumnsList(): Promise<string[]> {
    const metadata = this.metarRepository.metadata;
    return metadata.columns.map((column) => column.propertyName);
  }

  // Get Column(s) Data by Column Name(s)
  async getColumnDataByName(columnNames: string[]): Promise<any[]> {
    if (!columnNames || columnNames.length === 0) {
      throw new NotFoundException(`نام ستون‌ مشخص نشده است!`);
    }

    const columns = await this.getAllColumnsList();
    const invalidColumns = columnNames.filter(
      (name) => !columns.includes(name),
    );

    if (invalidColumns.length > 0) {
      throw new NotFoundException(
        `ستون‌های نامعتبر: ${invalidColumns.join(', ')}`,
      );
    }

    // Convert array of column names to an object with boolean values
    const selectObject = columnNames.reduce(
      (acc, columnName) => {
        acc[columnName] = true;
        return acc;
      },
      {} as Record<string, boolean>,
    );

    return this.metarRepository.find({
      select: selectObject,
    });
  }
}
