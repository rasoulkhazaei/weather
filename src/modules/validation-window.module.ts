import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ValidationWindowService } from '../common/services/validation-window.service';

@Module({
  imports: [ConfigModule],
  providers: [ValidationWindowService],
  exports: [ValidationWindowService],
})
export class ValidationWindowModule {}


