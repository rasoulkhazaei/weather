import { Module } from '@nestjs/common';
import { FileHandlerService } from './file-handler.service';

@Module({
  providers: [FileHandlerService],
  exports: [FileHandlerService], // so other modules (like data) can use it
})
export class FileHandlerModule {}
