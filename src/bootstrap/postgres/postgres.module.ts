import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB-POSTGRES_HOST'),
        port: configService.get('DB_POSTGRES_PORT'),
        username: configService.get('DB_POSTGRES_USERNAME'),
        password: configService.get('DB_POSTGRES_PASSWORD'),
        database: configService.get('DB_POSTGRES_NAME'),
        entities: [__dirname + '/../../entities/*.entity{.ts,.js}'],
        migrations: [__dirname + '/../../migrations/*{.ts,.js}'],
        // migrationsTableName: 'migrations',
        synchronize: true, // False in production, true in development
        logging: false, // Disable query logging
        // migrationsRun: false, // Do not run migrations automatically. Set to true if you want to run migrations on startup.
      }),
      inject: [ConfigService],
    }),
  ],
})
export class PostgresModule {}
