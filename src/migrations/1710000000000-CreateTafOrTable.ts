import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTafOrTable1710000000000 implements MigrationInterface {
    name = 'CreateTafOrTable1710000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS public.tafor
            (
                stationid character varying COLLATE pg_catalog."default" NOT NULL,
                "reportTime" timestamp without time zone NOT NULL,
                rawtext text COLLATE pg_catalog."default" NOT NULL,
                CONSTRAINT "PK_tafor" PRIMARY KEY (stationid, "reportTime")
            )
            TABLESPACE pg_default;
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS public.tafor`);
    }
} 