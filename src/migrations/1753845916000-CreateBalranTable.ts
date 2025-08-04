import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBoltanTable1753845916000 implements MigrationInterface {
  name = 'CreateBoltanTable1753845916000'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "boltan" (
        "id" SERIAL PRIMARY KEY,
        "title_text" varchar,
        "current_date" varchar,
        "bolton_description" text,
        "forecast_officer" varchar,
        "analysis_center_number" varchar,
        "weather_data" json,
        "timestamp" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        "isActive" boolean DEFAULT true
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "boltan"');
  }
}