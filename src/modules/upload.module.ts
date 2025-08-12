import { Module } from '@nestjs/common';
import { UploadController } from '../controllers/upload.controller';
import { MetarModule } from './metar.module';
import { TaforModule } from './tafor.module';
import { SynopModule } from './synop.module';
import { RaforModule } from './rafor.module';
import { OtherDataModule } from './otherdata.module';
import { PendagModule } from './pendag.module';
import { WarningModule } from './warning.module';

@Module({
  imports: [
    MetarModule,
    TaforModule,
    SynopModule,
    RaforModule,
    OtherDataModule,
    PendagModule,
    WarningModule,
  ],
  controllers: [UploadController],
})
export class UploadModule {}
