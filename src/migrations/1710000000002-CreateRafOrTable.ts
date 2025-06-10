import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateRafOrTable1710000000002 implements MigrationInterface {
    name = 'CreateRafOrTable1710000000002'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS public.rafor
            (
                "reportTime" timestamp without time zone NOT NULL,
                rawtext text COLLATE pg_catalog."default" NOT NULL,
                regionid varchar NOT NULL
            )
            TABLESPACE pg_default;
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS public.rafor`);
    }
} 