import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { ConfigServerModule } from './config-server/config-server.module';
import { PostgresModule } from './postgres/postgres.module';
import { I18nModule } from './i18n/i18n.module';
import { BasicStrategy } from '../common/strategies/basic.strategy';
import { LoggerService } from '../common/services/logger.service';

@Module({
  imports: [ConfigServerModule, PostgresModule, PassportModule, I18nModule],
  providers: [LoggerService, BasicStrategy],
  exports: [LoggerService],
})
export class BootstrapModule {}
