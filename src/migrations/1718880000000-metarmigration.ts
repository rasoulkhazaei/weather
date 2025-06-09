// import { MigrationInterface, QueryRunner } from 'typeorm';

// export class MetarMigration1718880000000 implements MigrationInterface {
//   name = 'MetarMigration1718880000000';

//   public async up(queryRunner: QueryRunner): Promise<void> {
//     //  Metar
//     await queryRunner.query(`
//             CREATE TABLE IF NOT EXISTS "metar" (
//                 "id" SERIAL NOT NULL,
//                 "stationId" character varying NOT NULL,
//                 "geom" geometry(Point,4326),
//                 "reportTime" TIMESTAMP NOT NULL,
//                 "temperatureC" integer,
//                 "dewPointC" integer,
//                 "humidity" integer,
//                 "windDirection" integer,
//                 "windspeed" double precision,
//                 "visibilityMeters" integer,
//                 "pressure" integer,
//                 "flightCategory" character varying,
//                 "isCAVOK" boolean NOT NULL DEFAULT false,
//                 "phenomenons" text NOT NULL DEFAULT '[]',
//                 "clouds" text NOT NULL DEFAULT '[]',
//                 "rawText" text NOT NULL,
//                 "maintext" text,
//                 "icon" character varying,
//                 CONSTRAINT "PK_metar" PRIMARY KEY ("id")
//             )
//         `);
//     // Create indexes
//     await queryRunner.query(
//       `CREATE INDEX IF NOT EXISTS "IDX_metar_stationId" ON "metar" ("stationId")`,
//     );
//     await queryRunner.query(
//       `CREATE INDEX IF NOT EXISTS "IDX_metar_reportTime" ON "metar" ("reportTime")`,
//     );
//     await queryRunner.query(
//       `CREATE INDEX IF NOT EXISTS "IDX_metar_isCAVOK" ON "metar" ("isCAVOK")`,
//     );

//     //     //  Stations
//     //     await queryRunner.query();
//     //     await queryRunner.query();
//     //     await queryRunner.query();

//     //     //  Regions
//     //     await queryRunner.query();
//     //     await queryRunner.query();

//     //     //  phenomenons
//     //     await queryRunner.query();
//     //     await queryRunner.query();

//     //     //  Synop
//     //     await queryRunner.query();
//     //     await queryRunner.query();
//   }

//   public async down(queryRunner: QueryRunner): Promise<void> {
//     // Drop indexes first
//     await queryRunner.query(`DROP INDEX IF EXISTS "IDX_metar_phenomenons"`);
//     await queryRunner.query(`DROP INDEX IF EXISTS "IDX_metar_clouds"`);
//     await queryRunner.query(`DROP INDEX IF EXISTS "IDX_metar_isCAVOK"`);
//     await queryRunner.query(`DROP INDEX IF EXISTS "IDX_metar_reportTime"`);
//     await queryRunner.query(`DROP INDEX IF EXISTS "IDX_metar_stationId"`);

//     // Then drop the table
//     await queryRunner.query(`DROP TABLE IF EXISTS "metar"`);
//   }
// }
