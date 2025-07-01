import { Injectable } from '@nestjs/common';

@Injectable()
export class SynopReportService {
  create() {
    return 'This action adds a new synopReport';
  }

  findAll() {
    return `This action returns all synopReport`;
  }

  findOne(id: number) {
    return `This action returns a #${id} synopReport`;
  }

  update(id: number) {
    return `This action updates a #${id} synopReport`;
  }

  remove(id: number) {
    return `This action removes a #${id} synopReport`;
  }
}
