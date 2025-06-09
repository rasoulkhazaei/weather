import { Module } from '@nestjs/common';
import { GeojsonService } from '../services/geojson.service';
import { GeojsonController } from '../controllers/geojson.controller';

@Module({
  controllers: [GeojsonController],
  providers: [GeojsonService],
})
export class GeojsonModule {}
