import { Module, forwardRef } from '@nestjs/common';
import { FileReaderService } from '../services/file-reader.service';
import { SynopModule } from './synop.module';

@Module({
  imports: [forwardRef(() => SynopModule)], // اینجا forwardRef اضافه کن
  providers: [FileReaderService],
  exports: [FileReaderService],
})
export class FileReaderModule {}
