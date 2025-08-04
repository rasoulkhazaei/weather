import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Create Report Table Migration
 * 
 * This TypeORM migration creates the main 'report' table for storing weather
 * observation data from various meteorological sources. The migration establishes
 * the database schema for weather reports with comprehensive field definitions
 * and proper data types.
 * 
 * Migration Details:
 * - Timestamp: 1753845515000 (January 29, 2025, 11:45:15 UTC)
 * - Operation: CREATE TABLE
 * - Table Name: "report"
 * - Primary Key: "id" (SERIAL)
 * 
 * Table Purpose:
 * - Store weather observations from multiple sources (SYNOP, METAR, TAFOR, etc.)
 * - Support geospatial queries with PostGIS geometry
 * - Handle both structured and raw meteorological data
 * - Enable time-series weather data analysis
 * 
 * Key Features:
 * - PostGIS geometry support for location data
 * - JSON columns for complex weather conditions
 * - Flexible schema supporting multiple report types
 * - Proper indexing considerations for performance
 * 
 * Dependencies:
 * - PostgreSQL database
 * - PostGIS extension for geometry support
 * - JSON support for complex data structures
 */
export class CreateReportTable1753845515000 implements MigrationInterface {
  /**
   * Migration Name
   * 
   * Unique identifier for this migration, used by TypeORM to track
   * which migrations have been applied to the database.
   * 
   * Format: ClassName + Timestamp
   * Purpose: Migration tracking and rollback support
   */
  name = 'CreateReportTable1753845515000'

  /**
   * Migration Up Method
   * 
   * Executes the forward migration to create the report table.
   * This method defines the complete table structure with all
   * columns, data types, and constraints.
   * 
   * Table Schema Details:
   * 
   * Primary Key:
   * - id: Auto-incrementing serial primary key
   * 
   * Required Fields:
   * - stationId: Weather station identifier (NOT NULL)
   * - type: Report type classification (NOT NULL)
   * 
   * Optional Weather Data:
   * - temperatureC: Air temperature in Celsius
   * - dewPointC: Dew point temperature in Celsius
   * - humidity: Relative humidity percentage
   * - windDirection: Wind direction in degrees
   * - windSpeedKts: Wind speed in knots
   * - windGustKts: Wind gust speed in knots
   * - visibilityMeters: Visibility distance in meters
   * - barometerKpa: Barometric pressure in kilopascals
   * - flightCategory: Aviation weather category
   * 
   * Geospatial Data:
   * - geom: PostGIS Point geometry with SRID 4326 (WGS84)
   * 
   * Temporal Data:
   * - reportTime: Timestamp with automatic default
   * 
   * Complex Data (JSON):
   * - conditions: Weather conditions and phenomena
   * - clouds: Cloud layer information
   * - ceiling: Cloud ceiling data
   * 
   * Raw Data:
   * - rawText: Original unprocessed report text
   * 
   * @param queryRunner - TypeORM query runner for executing SQL
   * @returns Promise<void> - Completes when table is created
   * @throws Database errors if table creation fails
   */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "report" (
        -- Primary Key: Auto-incrementing unique identifier
        "id" SERIAL PRIMARY KEY,
        
        -- Station Information: Required field linking to weather station
        "stationId" varchar NOT NULL,
        
        -- Geospatial Data: PostGIS Point geometry for location
        -- SRID 4326 = WGS84 coordinate system (latitude/longitude)
        -- Enables spatial queries and geographic analysis
        "geom" geometry(Point,4326),
        
        -- Temporal Data: Timestamp of weather observation
        -- Defaults to current timestamp for automatic timestamping
        "reportTime" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        
        -- Temperature Measurements: Core meteorological parameters
        "temperatureC" float,    -- Air temperature in Celsius
        "dewPointC" float,       -- Dew point temperature in Celsius
        "humidity" float,        -- Relative humidity percentage (0-100)
        
        -- Wind Measurements: Direction and speed parameters
        "windDirection" float,   -- Wind direction in degrees (0-360)
        "windSpeedKts" float,    -- Sustained wind speed in knots
        "windGustKts" float,     -- Maximum gust speed in knots
        
        -- Visibility and Pressure: Additional meteorological data
        "visibilityMeters" float, -- Horizontal visibility in meters
        "barometerKpa" float,     -- Atmospheric pressure in kilopascals
        
        -- Aviation Data: Flight category for aviation weather
        "flightCategory" varchar, -- VFR, MVFR, IFR, LIFR categories
        
        -- Complex Weather Data: JSON storage for structured information
        "conditions" json,       -- Weather conditions and phenomena
        "clouds" json,          -- Cloud layer information and coverage
        "ceiling" json,         -- Cloud ceiling height and coverage
        
        -- Raw Data Preservation: Original report text
        "rawText" text,         -- Unprocessed meteorological report
        
        -- Classification: Report type identifier (Required)
        "type" varchar NOT NULL -- Report format: synop, metar, tafor, etc.
      )
    `);
  }

  /**
   * Migration Down Method
   * 
   * Executes the reverse migration to drop the report table.
   * This method provides rollback capability to undo the migration
   * if needed during development or deployment issues.
   * 
   * Rollback Operation:
   * - Drops the entire "report" table
   * - Removes all data and structure
   * - Cannot be undone without data backup
   * 
   * Safety Considerations:
   * - All report data will be permanently lost
   * - Dependent tables/views should be handled first
   * - Consider data backup before rollback
   * - Foreign key constraints may prevent deletion
   * 
   * @param queryRunner - TypeORM query runner for executing SQL
   * @returns Promise<void> - Completes when table is dropped
   * @throws Database errors if table deletion fails
   */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "report"');
  }
}