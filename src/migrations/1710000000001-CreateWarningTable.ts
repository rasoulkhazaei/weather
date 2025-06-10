import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateWarningTable1710000000001 implements MigrationInterface {
    name = 'CreateWarningTable1710000000001'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS public.warning
            (
                "reportTime" timestamp without time zone NOT NULL,
                rawtext text COLLATE pg_catalog."default" NOT NULL,
                stationid varchar NOT NULL
            )
            TABLESPACE pg_default;
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS public.warning`);
    }
} 