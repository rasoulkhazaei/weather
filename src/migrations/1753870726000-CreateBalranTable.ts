import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBackupFieldsToBoltanTable1753870726000 implements MigrationInterface {
  name = 'AddBackupFieldsToBoltanTable1753870726000'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "boltan"
      ADD COLUMN "is_backup" boolean DEFAULT false,
      ADD COLUMN "backupDate" TIMESTAMP NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "boltan"
      DROP COLUMN "is_backup",
      DROP COLUMN "backupDate"
    `);
  }
}