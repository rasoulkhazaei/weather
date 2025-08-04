import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config/dist/config.module';
import { LocalConfigService } from './local-config.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
  ],
  providers: [LocalConfigService],
  exports: [LocalConfigService],
})
export class ConfigServerModule {}
