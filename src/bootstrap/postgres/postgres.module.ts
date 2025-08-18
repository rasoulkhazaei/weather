import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_POSTGRES_HOST'),
        port: configService.get('DB_POSTGRES_PORT'),
        username: configService.get('DB_POSTGRES_USERNAME'),
        password: configService.get('DB_POSTGRES_PASSWORD'),
        database: configService.get('DB_POSTGRES_NAME'),
        entities: [__dirname + '/../../entities/*.entity{.ts,.js}'],
        migrations: [__dirname + '/../../migrations/*{.ts,.js}'],
        migrationsTableName: 'migrations',
        synchronize: true, // Disabled to prevent auto-schema changes
        logging: false, // Enable logging temporarily to debug issues
        migrationsRun: false, // Run migrations automatically
      }),
      inject: [ConfigService],
    }),
  ],
})
export class PostgresModule {}
