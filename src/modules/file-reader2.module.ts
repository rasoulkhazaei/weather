import { Module, forwardRef } from '@nestjs/common';
import { FileReader2Service } from '../services/file-reader2.service';
import { SynopModule } from './synop.module';

@Module({
  imports: [forwardRef(() => SynopModule)],
  providers: [FileReader2Service],
  exports: [FileReader2Service],
})
export class FileReader2Module {}
