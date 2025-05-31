import { Module } from '@nestjs/common';
import { SynopService } from '../services/synop.service';
import { SynopController } from '../controllers/synop.controller';

@Module({
  controllers: [SynopController],
  providers: [SynopService],
})
export class SynopModule {}
