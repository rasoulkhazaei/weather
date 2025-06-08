import { MigrationInterface, QueryRunner } from "typeorm";

export class MetarMigration1718880000000 implements MigrationInterface {
    name = 'MetarMigration1718880000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create metar table if it doesn't exist
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS metar (
                id SERIAL PRIMARY KEY,
                station_id varchar NOT NULL DEFAULT 'unknown',
                raw_text text NOT NULL,
                report_time timestamp NOT NULL,
                phenomenons jsonb NOT NULL DEFAULT '[]',
                clouds jsonb NOT NULL DEFAULT '[]',
                is_center boolean NOT NULL DEFAULT false,
                is_cavok boolean NOT NULL DEFAULT false,
                station_name_farsi varchar NOT NULL DEFAULT 'unknown',
                icon varchar NOT NULL DEFAULT 'clear-day',
                tafor varchar NOT NULL DEFAULT 'NO DATA',
                geom text NOT NULL,
                temperature float,
                dewpoint float,
                wind_direction integer,
                wind_speed integer,
                wind_gust integer,
                visibility integer,
                pressure float,
                created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // Create indexes for better query performance
        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS idx_metar_station_id ON metar(station_id);
            CREATE INDEX IF NOT EXISTS idx_metar_report_time ON metar(report_time);
            CREATE INDEX IF NOT EXISTS idx_metar_is_cavok ON metar(is_cavok);
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop indexes first
        await queryRunner.query(`
            DROP INDEX IF EXISTS idx_metar_station_id;
            DROP INDEX IF EXISTS idx_metar_report_time;
            DROP INDEX IF EXISTS idx_metar_is_cavok;
        `);

        // Drop the table
        await queryRunner.query(`DROP TABLE IF EXISTS metar;`);
    }
} 