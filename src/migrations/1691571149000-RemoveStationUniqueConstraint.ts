import { MigrationInterface, QueryRunner } from 'typeorm';

export class RemoveStationUniqueConstraint1691571149000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // First, remove any foreign key constraints that might be depending on this
    await queryRunner.query(`
            DO $$ 
            DECLARE
                r RECORD;
            BEGIN
                FOR r IN (SELECT DISTINCT tc.table_schema, tc.constraint_name, tc.table_name
                    FROM information_schema.table_constraints AS tc 
                    WHERE tc.constraint_type = 'FOREIGN KEY' 
                    AND tc.table_name = 'station'
                    ) 
                LOOP
                    EXECUTE 'ALTER TABLE ' || quote_ident(r.table_schema) || '.' || quote_ident(r.table_name) || ' DROP CONSTRAINT ' || quote_ident(r.constraint_name);
                END LOOP;
            END $$;
        `);

    // Then remove the unique constraint
    await queryRunner.query(`
            ALTER TABLE "station" DROP CONSTRAINT IF EXISTS "UQ_884dc19f23fa837bc44d9c0eef6";
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Add back the unique constraint if needed to rollback
    await queryRunner.query(`
            ALTER TABLE "station" ADD CONSTRAINT "UQ_884dc19f23fa837bc44d9c0eef6" UNIQUE ("station_id");
        `);
  }
}
