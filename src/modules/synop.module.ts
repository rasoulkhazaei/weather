import { Module } from '@nestjs/common';
import { SynopService } from '../services/synop.service';
import { SynopController } from '../controllers/synop.controller';
import { FileReaderModule } from './file-reader.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Synop } from 'src/entities/synop.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Synop]), FileReaderModule],
  controllers: [SynopController],
  providers: [SynopService],
})
export class SynopModule {}
