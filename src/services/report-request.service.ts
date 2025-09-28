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
  ): Promise<ReportRequest> {
    const reportRequest = this.reportRequestRepository.create(
      createReportRequestDto,
    );
    return await this.reportRequestRepository.save(reportRequest);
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
  ): Promise<ReportRequest> {
    const reportRequest = await this.findOne(id);
    Object.assign(reportRequest, updateReportRequestDto);
    return await this.reportRequestRepository.save(reportRequest);
  }

  async remove(id: number): Promise<void> {
    const reportRequest = await this.findOne(id);
    await this.reportRequestRepository.remove(reportRequest);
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
