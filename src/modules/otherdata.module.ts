import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OtherData } from '../entities/otherdata.entity';
import { OtherDataService } from '../services/otherdata.service';
import { OtherDataController } from '../controllers/otherdata.controller';

@Module({
    imports: [TypeOrmModule.forFeature([OtherData])],
    providers: [OtherDataService],
    controllers: [OtherDataController],
    exports: [OtherDataService],
})
export class OtherDataModule {} 