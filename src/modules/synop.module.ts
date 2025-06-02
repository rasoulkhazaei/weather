import { Module } from '@nestjs/common';
import { SynopService } from '../services/synop.service';
import { SynopController } from '../controllers/synop.controller';
import { FileReaderModule } from './file-reader.module';

@Module({
  imports: [FileReaderModule],
  controllers: [SynopController],
  providers: [SynopService],
})
export class SynopModule {}
