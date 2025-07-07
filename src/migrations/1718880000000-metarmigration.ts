import { MigrationInterface, QueryRunner } from "typeorm";

export class MetarMigration1718880000000 implements MigrationInterface {
    name = 'MetarMigration1718880000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create metar table if it doesn't exist
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS metar (
                id SERIAL PRIMARY KEY,
                "stationId" varchar NOT NULL DEFAULT 'unknown',
                "rawText" text NOT NULL DEFAULT '',
                "reportTime" timestamp NULL,
                phenomenons jsonb NOT NULL DEFAULT '[]',
                clouds jsonb NOT NULL DEFAULT '[]',
                "isCenter" boolean NOT NULL DEFAULT false,
                "isCAVOK" boolean NOT NULL DEFAULT false,
                "stationNameFarsi" varchar NOT NULL DEFAULT 'unknown',
                icon varchar NOT NULL DEFAULT 'clear-day',
                tafor varchar NOT NULL DEFAULT 'NO DATA',
                geom text NOT NULL,
                temperature double precision,
                dewpoint double precision,
                "windDirection" int,
                "windSpeed" int,
                "windGust" int,
                visibility int,
                pressure double precision,
                "createdAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
                "updatedAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // Create indexes for better query performance
        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS idx_metar_stationId ON metar("stationId");
            CREATE INDEX IF NOT EXISTS idx_metar_reportTime ON metar("reportTime");
            CREATE INDEX IF NOT EXISTS idx_metar_isCAVOK ON metar("isCAVOK");
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop indexes first
        await queryRunner.query(`
            DROP INDEX IF EXISTS idx_metar_stationId;
            DROP INDEX IF EXISTS idx_metar_reportTime;
            DROP INDEX IF EXISTS idx_metar_isCAVOK;
        `);

        // Drop the table
        await queryRunner.query(`DROP TABLE IF EXISTS metar;`);
    }
}
