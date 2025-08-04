import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateFashaBoltanTable1753870800000 implements MigrationInterface {
  name = 'CreateFashaBoltanTable1753870800000'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "fasha_boltan" (
        "id" SERIAL PRIMARY KEY,
        "weather_data" json,
        "timestamp" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        "isActive" boolean DEFAULT true,
        "is_backup" boolean DEFAULT false,
        "backupDate" TIMESTAMP NULL
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "fasha_boltan"');
  }
}