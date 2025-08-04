import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Create Period Report Table Migration
 * 
 * This TypeORM migration creates the 'periodReport' table for storing periodic
 * weather observation data optimized for time-series analysis. Unlike the main
 * report table, this table is designed specifically for historical weather data
 * analysis and climate studies.
 * 
 * Migration Details:
 * - Timestamp: 1753845515000 (January 29, 2025, 11:45:15 UTC)
 * - Operation: CREATE TABLE
 * - Table Name: "periodReport"
 * - Primary Key: "id" (SERIAL)
 * 
 * Table Purpose:
 * - Store periodic weather observations for time-series analysis
 * - Support historical weather pattern studies
 * - Enable climate trend analysis and research
 * - Provide optimized structure for temporal queries
 * 
 * Key Differences from Report Table:
 * - Most fields are NOT NULL (required for analysis)
 * - No rawText field (processed data only)
 * - Optimized for complete weather records
 * - Designed for analytical workloads
 * 
 * Key Features:
 * - PostGIS geometry support for spatial analysis
 * - JSON columns for complex weather conditions
 * - Required fields ensure data completeness
 * - Optimized for time-series queries
 * 
 * Dependencies:
 * - PostgreSQL database
 * - PostGIS extension for geometry support
 * - JSON support for complex data structures
 */
export class CreatePeriodReportTable1753845515000 implements MigrationInterface {
  /**
   * Migration Name
   * 
   * Unique identifier for this migration, used by TypeORM to track
   * which migrations have been applied to the database.
   * 
   * Format: ClassName + Timestamp
   * Purpose: Migration tracking and rollback support
   */
  name = 'CreatePeriodReportTable1753845515000'

  /**
   * Migration Up Method
   * 
   * Executes the forward migration to create the periodReport table.
   * This method defines the complete table structure optimized for
   * time-series weather data analysis.
   * 
   * Table Schema Details:
   * 
   * Primary Key:
   * - id: Auto-incrementing serial primary key
   * 
   * Required Fields (NOT NULL):
   * - stationId: Weather station identifier
   * - temperatureC: Air temperature (required for analysis)
   * - dewPointC: Dew point temperature (required for humidity calculations)
   * - humidity: Relative humidity percentage (required for comfort analysis)
   * - windDirection: Wind direction (required for pattern analysis)
   * - windSpeedKts: Wind speed (required for energy assessments)
   * - windGustKts: Wind gust speed (required for extreme weather analysis)
   * - visibilityMeters: Visibility distance (required for air quality studies)
   * - barometerKpa: Barometric pressure (required for weather patterns)
   * - flightCategory: Aviation category (required for aviation analysis)
   * - type: Report type classification (required for data filtering)
   * 
   * Optional Fields:
   * - geom: PostGIS Point geometry for spatial queries
   * - conditions: Weather conditions (JSON)
   * - clouds: Cloud information (JSON)
   * - ceiling: Ceiling information (JSON)
   * 
   * Temporal Data:
   * - reportTime: Timestamp with automatic default
   * 
   * Notable Omissions:
   * - rawText: Not included as period reports contain processed data only
   * 
   * @param queryRunner - TypeORM query runner for executing SQL
   * @returns Promise<void> - Completes when table is created
   * @throws Database errors if table creation fails
   */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "periodReport" (
        -- Primary Key: Auto-incrementing unique identifier
        "id" SERIAL PRIMARY KEY,
        
        -- Station Information: Required field for time-series grouping
        "stationId" varchar NOT NULL,
        
        -- Geospatial Data: PostGIS Point geometry for spatial analysis
        -- SRID 4326 = WGS84 coordinate system (latitude/longitude)
        -- Optional to allow for station-based analysis without coordinates
        "geom" geometry(Point,4326),
        
        -- Temporal Data: Critical for time-series analysis
        -- Defaults to current timestamp for automatic timestamping
        "reportTime" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        
        -- Core Temperature Measurements: Required for climate analysis
        "temperatureC" float,    -- Air temperature in Celsius (NOT NULL)
        "dewPointC" float,       -- Dew point temperature in Celsius (NOT NULL)
        "humidity" float,        -- Relative humidity percentage (NOT NULL)
        
        -- Wind Measurements: Required for wind pattern analysis
        "windDirection" float,   -- Wind direction in degrees (NOT NULL)
        "windSpeedKts" float,    -- Sustained wind speed in knots (NOT NULL)
        "windGustKts" float,     -- Maximum gust speed in knots (NOT NULL)
        
        -- Visibility and Pressure: Required for comprehensive analysis
        "visibilityMeters" float, -- Horizontal visibility in meters (NOT NULL)
        "barometerKpa" float,     -- Atmospheric pressure in kilopascals (NOT NULL)
        
        -- Aviation Data: Required for aviation weather trend analysis
        "flightCategory" varchar, -- VFR, MVFR, IFR, LIFR categories (NOT NULL)
        
        -- Complex Weather Data: Optional JSON storage for detailed analysis
        "conditions" json,       -- Weather conditions and phenomena
        "clouds" json,          -- Cloud layer information and coverage
        "ceiling" json,         -- Cloud ceiling height and coverage
        
        -- Classification: Report type identifier (Required for filtering)
        "type" varchar NOT NULL -- Report format: period_synop, hourly, daily, etc.
      )
    `);
  }

  /**
   * Migration Down Method
   * 
   * Executes the reverse migration to drop the periodReport table.
   * This method provides rollback capability to undo the migration
   * if needed during development or deployment issues.
   * 
   * Rollback Operation:
   * - Drops the entire "periodReport" table
   * - Removes all periodic weather data and structure
   * - Cannot be undone without data backup
   * 
   * Impact Considerations:
   * - All historical weather analysis data will be lost
   * - Time-series analysis capabilities will be removed
   * - Climate study data will be permanently deleted
   * - Dependent analytics and reports will be affected
   * 
   * Safety Considerations:
   * - All period report data will be permanently lost
   * - Backup historical data before rollback
   * - Consider impact on analytics and reporting systems
   * - Foreign key constraints may prevent deletion
   * - Dependent views or materialized views should be handled first
   * 
   * @param queryRunner - TypeORM query runner for executing SQL
   * @returns Promise<void> - Completes when table is dropped
   * @throws Database errors if table deletion fails
   */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "periodReport"');
  }
}