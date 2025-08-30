import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReportRequest } from '../entities/report-request.entity';
import { CreateReportRequestDto } from '../dto/create-report-request.dto';
import { UpdateReportRequestDto } from '../dto/update-report-request.dto';

@Injectable()
export class ReportRequestService {
  constructor(
    @InjectRepository(ReportRequest)
    private reportRequestRepository: Repository<ReportRequest>,
  ) {}

  async create(
    createReportRequestDto: CreateReportRequestDto,
    saveToDb: boolean = true,
  ): Promise<ReportRequest> {
    const reportRequest = this.reportRequestRepository.create(
      createReportRequestDto,
    );
    if (saveToDb) {
      return await this.reportRequestRepository.save(reportRequest);
    } else {
      // Return the created entity without saving
      return reportRequest;
    }
  }

  async findAll(): Promise<ReportRequest[]> {
    return await this.reportRequestRepository.find();
  }

  async findOne(id: number): Promise<ReportRequest> {
    const reportRequest = await this.reportRequestRepository.findOne({
      where: { id },
    });

    if (!reportRequest) {
      throw new NotFoundException(`Report request with ID ${id} not found`);
    }

    return reportRequest;
  }

  async update(
    id: number,
    updateReportRequestDto: UpdateReportRequestDto,
    saveToDb: boolean = true,
  ): Promise<ReportRequest> {
    const reportRequest = await this.findOne(id);
    Object.assign(reportRequest, updateReportRequestDto);
    if (saveToDb) {
      return await this.reportRequestRepository.save(reportRequest);
    } else {
      // Return the updated entity without saving
      return reportRequest;
    }
  }

  async remove(id: number, saveToDb: boolean = true): Promise<ReportRequest> {
    const reportRequest = await this.findOne(id);
    if (saveToDb) {
      await this.reportRequestRepository.remove(reportRequest);
    }
    return reportRequest;
  }

  async findByStatus(status: string): Promise<ReportRequest[]> {
    return await this.reportRequestRepository.find({
      where: { status },
    });
  }

  async findByRequesterEmail(email: string): Promise<ReportRequest[]> {
    return await this.reportRequestRepository.find({
      where: { requesterEmail: email },
    });
  }
}
