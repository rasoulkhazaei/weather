import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateOtherDataTable1710000000003 implements MigrationInterface {
    name = 'CreateOtherDataTable1710000000003'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS public.otherdata
            (
                type character varying COLLATE pg_catalog."default" NOT NULL,
                "reportTime" timestamp without time zone NOT NULL,
                rawtext text COLLATE pg_catalog."default" NOT NULL,
                CONSTRAINT "PK_otherdata" PRIMARY KEY (type, "reportTime")
            )
            TABLESPACE pg_default;
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS public.otherdata`);
    }
} 