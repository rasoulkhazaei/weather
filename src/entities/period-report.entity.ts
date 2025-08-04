import { Entity, PrimaryColumn, Column, Point, Timestamp } from 'typeorm';

/**
 * Period Report Entity
 * 
 * This entity represents periodic weather reports that are collected and stored
 * over specific time intervals. Unlike the main Report entity, PeriodReport is
 * designed for time-series weather data analysis and historical weather patterns.
 * 
 * The period report table serves as a specialized storage for weather observations
 * that need to be analyzed over time periods, making it ideal for:
 * - Historical weather analysis
 * - Climate trend studies
 * - Periodic weather summaries
 * - Time-based weather data aggregation
 * 
 * Key Differences from Report Entity:
 * - Most fields are NOT NULL (required data for analysis)
 * - Missing rawText field (processed data only)
 * - Optimized for time-series analysis
 * - Designed for complete weather records
 * 
 * Database Table: 'periodReport'
 * Primary Key: id (auto-generated serial)
 * Spatial Reference System: WGS84 (SRID 4326)
 * Purpose: Time-series weather data storage and analysis
 */
@Entity({ name: 'periodReport' })
export class PeriodReport {
  /**
   * Primary Key - Period Report Identifier
   * 
   * Unique identifier for each period weather report record.
   * This is an auto-incrementing serial number that serves
   * as the primary key for the periodReport table.
   * 
   * Type: INTEGER (Serial)
   * Constraints: PRIMARY KEY, NOT NULL
   */
  @PrimaryColumn()
  id: number;

  /**
   * Station Identifier
   * 
   * Unique identifier for the meteorological station that
   * generated this periodic weather report. This links the
   * period report to a specific weather station location.
   * 
   * Examples: "OIII", "40754", "PERIOD_STATION_001"
   * 
   * Type: VARCHAR
   * Constraints: NOT NULL
   * Related: Links to station records
   * Purpose: Station identification for time-series analysis
   */
  @Column()
  stationId: string;

  /**
   * Geographic Location Point
   * 
   * PostGIS geometry point representing the exact geographic
   * location where this periodic weather observation was made.
   * Uses WGS84 coordinate system (SRID 4326).
   * 
   * Format: POINT(longitude latitude)
   * Example: POINT(51.3347 35.6892) for Tehran
   * 
   * Type: GEOMETRY(Point, 4326)
   * Constraints: NULLABLE
   * Spatial Reference: WGS84 (SRID 4326)
   * Purpose: Geospatial analysis and location-based queries
   */
  @Column({
    type: 'geometry',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  geom: Point;

  /**
   * Report Timestamp
   * 
   * The date and time when this periodic weather observation was recorded.
   * Automatically defaults to the current timestamp when a new record is
   * inserted if no explicit time is provided. Critical for time-series analysis.
   * 
   * Format: YYYY-MM-DD HH:MM:SS
   * Example: 2024-01-15 14:30:00
   * 
   * Type: TIMESTAMP
   * Default: CURRENT_TIMESTAMP
   * Timezone: UTC (recommended for consistency)
   * Purpose: Time-series ordering and temporal analysis
   */
  @Column({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  reportTime: Timestamp;

  /**
   * Air Temperature in Celsius (Required)
   * 
   * The ambient air temperature measured at the station in degrees Celsius.
   * This field is required for period reports as temperature is fundamental
   * for climate analysis and weather pattern studies.
   * 
   * Range: Typically -60°C to +60°C
   * Precision: Usually to 0.1°C
   * 
   * Type: FLOAT
   * Constraints: NOT NULL (required for period analysis)
   * Unit: Degrees Celsius (°C)
   * Purpose: Temperature trend analysis, climate studies
   */
  @Column()
  temperatureC: number;

  /**
   * Dew Point Temperature in Celsius (Required)
   * 
   * The temperature at which air becomes saturated with water vapor.
   * Required field for period reports as it's essential for humidity
   * calculations and climate pattern analysis.
   * 
   * Range: Always ≤ air temperature
   * Precision: Usually to 0.1°C
   * 
   * Type: FLOAT
   * Constraints: NOT NULL (required for period analysis)
   * Unit: Degrees Celsius (°C)
   * Relationship: dewPointC ≤ temperatureC
   * Purpose: Humidity analysis, comfort index calculations
   */
  @Column()
  dewPointC: number;

  /**
   * Relative Humidity Percentage (Required)
   * 
   * The amount of water vapor present in air expressed as a percentage
   * of the amount needed for saturation. Required for period reports
   * as humidity is crucial for climate analysis and comfort studies.
   * 
   * Range: 0% to 100%
   * Calculation: Derived from temperature and dew point
   * 
   * Type: FLOAT
   * Constraints: NOT NULL (required for period analysis)
   * Unit: Percentage (%)
   * Valid Range: 0-100
   * Purpose: Climate comfort analysis, agricultural applications
   */
  @Column()
  humidity: number;

  /**
   * Wind Direction in Degrees (Required)
   * 
   * The direction from which the wind is blowing, measured in degrees
   * from true north. Required for period reports to analyze wind
   * patterns and prevailing wind directions over time.
   * 
   * Range: 0° to 360° (or 1° to 360° in some systems)
   * Special Values: 0° or 360° = North, 090° = East, 180° = South, 270° = West
   * 
   * Type: FLOAT
   * Constraints: NOT NULL (required for period analysis)
   * Unit: Degrees (°)
   * Valid Range: 0-360
   * Purpose: Wind pattern analysis, prevailing wind studies
   */
  @Column()
  windDirection: number;

  /**
   * Wind Speed in Knots (Required)
   * 
   * The sustained wind speed measured over a standard period.
   * Required for period reports to analyze wind speed trends
   * and patterns over time intervals.
   * 
   * Conversion: 1 knot = 1.852 km/h = 0.514 m/s
   * Range: 0 to 200+ knots (extreme conditions)
   * 
   * Type: FLOAT
   * Constraints: NOT NULL (required for period analysis)
   * Unit: Knots (kt)
   * Minimum: 0
   * Purpose: Wind speed trend analysis, energy assessments
   */
  @Column()
  windSpeedKts: number;

  /**
   * Wind Gust Speed in Knots (Required)
   * 
   * The maximum instantaneous wind speed recorded during the
   * observation period. Required for period reports to track
   * extreme wind events and gust patterns over time.
   * 
   * Relationship: windGustKts ≥ windSpeedKts
   * Significance: Important for extreme weather analysis
   * 
   * Type: FLOAT
   * Constraints: NOT NULL (required for period analysis)
   * Unit: Knots (kt)
   * Relationship: >= windSpeedKts
   * Purpose: Extreme weather analysis, safety assessments
   */
  @Column()
  windGustKts: number;

  /**
   * Visibility Distance in Meters (Required)
   * 
   * The greatest horizontal distance at which prominent objects
   * can be seen and identified. Required for period reports to
   * analyze visibility trends and atmospheric clarity patterns.
   * 
   * Range: 0 to 10,000+ meters
   * Special Values: 9999 often indicates "10km or more"
   * Factors: Affected by fog, precipitation, dust, smoke, etc.
   * 
   * Type: FLOAT
   * Constraints: NOT NULL (required for period analysis)
   * Unit: Meters (m)
   * Minimum: 0
   * Purpose: Air quality analysis, transportation safety studies
   */
  @Column()
  visibilityMeters: number;

  /**
   * Barometric Pressure in Kilopascals (Required)
   * 
   * The atmospheric pressure measured at the station level.
   * Required for period reports as pressure is fundamental for
   * weather pattern analysis and climate studies.
   * 
   * Standard Pressure: ~101.325 kPa (1013.25 hPa) at sea level
   * Range: Typically 87-108 kPa (870-1080 hPa)
   * Note: Variable name suggests hPa but stores kPa values
   * 
   * Type: FLOAT
   * Constraints: NOT NULL (required for period analysis)
   * Unit: Kilopascals (kPa)
   * Conversion: 1 kPa = 10 hPa = 10 mbar
   * Purpose: Pressure trend analysis, weather system tracking
   */
  @Column()
  // barometerhPa: number; // Original comment indicates intended unit
  barometerKpa: number;

  /**
   * Flight Category Classification (Required)
   * 
   * Aviation weather category based on visibility and ceiling height.
   * Required for period reports to analyze aviation weather patterns
   * and flight condition trends over time.
   * 
   * Standard Categories:
   * - VFR (Visual Flight Rules): Good conditions
   * - MVFR (Marginal VFR): Moderate conditions  
   * - IFR (Instrument Flight Rules): Poor conditions
   * - LIFR (Low IFR): Very poor conditions
   * 
   * Type: VARCHAR
   * Constraints: NOT NULL (required for period analysis)
   * Values: "VFR", "MVFR", "IFR", "LIFR"
   * Purpose: Aviation weather trend analysis, flight safety studies
   */
  @Column()
  flightCategory: string;

  /**
   * Weather Conditions (JSON)
   * 
   * Structured JSON object containing detailed weather conditions
   * for the period report. This flexible format allows storage of
   * complex weather phenomena patterns over time.
   * 
   * Example Structure:
   * {
   *   "precipitation": "light rain",
   *   "intensity": "light",
   *   "phenomena": ["rain", "mist"],
   *   "descriptors": ["light", "intermittent"],
   *   "duration": "2 hours"
   * }
   * 
   * Type: JSON
   * Constraints: NULLABLE
   * Content: Weather phenomena, intensity, descriptors, duration
   * Purpose: Weather pattern analysis, phenomenon frequency studies
   */
  @Column({
    type: 'json',
    nullable: true,
  })
  conditions: JSON;

  /**
   * Cloud Information (JSON)
   * 
   * Detailed cloud observations for the period report, including
   * cloud layers, coverage, heights, and types. Essential for
   * analyzing cloud patterns and sky conditions over time.
   * 
   * Example Structure:
   * {
   *   "layers": [
   *     {
   *       "coverage": "SCT",
   *       "height": 2500,
   *       "type": "cumulus",
   *       "duration": "persistent"
   *     }
   *   ],
   *   "averageCoverage": "SCT"
   * }
   * 
   * Coverage Codes: CLR, FEW, SCT, BKN, OVC
   * 
   * Type: JSON
   * Constraints: NULLABLE
   * Content: Cloud layers, coverage, heights, types, patterns
   * Purpose: Cloud pattern analysis, sky condition studies
   */
  @Column({
    type: 'json',
    nullable: true,
  })
  clouds: JSON;

  /**
   * Ceiling Information (JSON)
   * 
   * Cloud ceiling data for the period report. The ceiling is defined
   * as the height of the lowest broken or overcast cloud layer.
   * Important for analyzing aviation conditions over time periods.
   * 
   * Example Structure:
   * {
   *   "height": 1500,
   *   "coverage": "BKN",
   *   "unlimited": false,
   *   "variability": "stable"
   * }
   * 
   * Type: JSON
   * Constraints: NULLABLE
   * Content: Ceiling height, coverage type, variability, trends
   * Purpose: Aviation weather analysis, ceiling trend studies
   */
  @Column({
    type: 'json',
    nullable: true,
  })
  ceiling: JSON;

  /**
   * Report Type Classification (Required)
   * 
   * Identifies the type/format of the meteorological period report.
   * Required field that categorizes the report according to the
   * source and processing method used for the period data.
   * 
   * Common Types for Period Reports:
   * - "period_synop": Periodic surface synoptic observations
   * - "period_metar": Periodic aviation weather reports
   * - "hourly": Hourly weather summaries
   * - "daily": Daily weather summaries
   * - "monthly": Monthly weather summaries
   * 
   * Type: VARCHAR
   * Constraints: NOT NULL (required for period analysis)
   * Purpose: Report classification, processing logic, data filtering
   */
  @Column()
  type: string;
}
