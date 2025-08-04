import { Column, Entity, PrimaryColumn, Point, Timestamp } from 'typeorm';

/**
 * Report Entity
 * 
 * This entity represents weather reports from various meteorological stations.
 * It serves as the main data structure for storing weather observation data
 * from different sources like SYNOP, METAR, TAFOR, etc.
 * 
 * The report table is designed to handle multiple types of weather reports
 * with a flexible structure that can accommodate various meteorological
 * data formats and standards.
 * 
 * Key Features:
 * - Supports geospatial data with PostGIS geometry points
 * - Handles multiple report types (SYNOP, METAR, TAFOR, etc.)
 * - Stores both structured and raw meteorological data
 * - Includes comprehensive weather parameters
 * - Supports JSON storage for complex weather conditions
 * 
 * Database Table: 'report'
 * Primary Key: id (auto-generated serial)
 * Spatial Reference System: WGS84 (SRID 4326)
 */
@Entity({ name: 'report' })
export class Report {
  /**
   * Primary Key - Report Identifier
   * 
   * Unique identifier for each weather report record.
   * This is an auto-incrementing serial number that serves
   * as the primary key for the report table.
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
   * generated this weather report. This links the report
   * to a specific weather station location.
   * 
   * Examples: "OIII", "40754", "METAR_STATION_001"
   * 
   * Type: VARCHAR
   * Constraints: NOT NULL
   * Related: Links to station records
   */
  @Column()
  stationId: string;

  /**
   * Geographic Location Point
   * 
   * PostGIS geometry point representing the exact geographic
   * location where this weather observation was made.
   * Uses WGS84 coordinate system (SRID 4326).
   * 
   * Format: POINT(longitude latitude)
   * Example: POINT(51.3347 35.6892) for Tehran
   * 
   * Type: GEOMETRY(Point, 4326)
   * Constraints: NULLABLE
   * Spatial Reference: WGS84 (SRID 4326)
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
   * The date and time when this weather observation was recorded.
   * Automatically defaults to the current timestamp when a new
   * record is inserted if no explicit time is provided.
   * 
   * Format: YYYY-MM-DD HH:MM:SS
   * Example: 2024-01-15 14:30:00
   * 
   * Type: TIMESTAMP
   * Default: CURRENT_TIMESTAMP
   * Timezone: UTC (recommended for consistency)
   */
  @Column({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  reportTime: Timestamp;

  /**
   * Air Temperature in Celsius
   * 
   * The ambient air temperature measured at the station
   * in degrees Celsius. This is one of the most fundamental
   * meteorological parameters.
   * 
   * Range: Typically -60°C to +60°C
   * Precision: Usually to 0.1°C
   * 
   * Type: FLOAT
   * Constraints: NULLABLE
   * Unit: Degrees Celsius (°C)
   */
  @Column({ nullable: true })
  temperatureC: number;

  /**
   * Dew Point Temperature in Celsius
   * 
   * The temperature at which air becomes saturated with water vapor.
   * This is crucial for calculating humidity and predicting fog,
   * frost, and precipitation likelihood.
   * 
   * Range: Always ≤ air temperature
   * Precision: Usually to 0.1°C
   * 
   * Type: FLOAT
   * Constraints: NULLABLE
   * Unit: Degrees Celsius (°C)
   * Relationship: dewPointC ≤ temperatureC
   */
  @Column({ nullable: true })
  dewPointC: number;

  /**
   * Relative Humidity Percentage
   * 
   * The amount of water vapor present in air expressed as a
   * percentage of the amount needed for saturation at the
   * same temperature and pressure.
   * 
   * Range: 0% to 100%
   * Calculation: Derived from temperature and dew point
   * 
   * Type: FLOAT
   * Constraints: NULLABLE
   * Unit: Percentage (%)
   * Valid Range: 0-100
   */
  @Column({ nullable: true })
  humidity: number;

  /**
   * Wind Direction in Degrees
   * 
   * The direction from which the wind is blowing, measured
   * in degrees from true north (0°/360°). Follows meteorological
   * convention where 090° indicates wind from the east.
   * 
   * Range: 0° to 360° (or 1° to 360° in some systems)
   * Special Values: 0° or 360° = North, 090° = East, 180° = South, 270° = West
   * Calm Conditions: May be null or 0 when wind speed is negligible
   * 
   * Type: FLOAT
   * Constraints: NULLABLE
   * Unit: Degrees (°)
   * Valid Range: 0-360
   */
  @Column({ nullable: true })
  windDirection: number;

  /**
   * Wind Speed in Knots
   * 
   * The sustained wind speed measured over a standard period
   * (typically 10 minutes for surface observations).
   * Measured in knots, which is the standard unit for
   * aviation and marine meteorology.
   * 
   * Conversion: 1 knot = 1.852 km/h = 0.514 m/s
   * Range: 0 to 200+ knots (extreme conditions)
   * 
   * Type: FLOAT
   * Constraints: NULLABLE
   * Unit: Knots (kt)
   * Minimum: 0
   */
  @Column({ nullable: true })
  windSpeedKts: number;

  /**
   * Wind Gust Speed in Knots
   * 
   * The maximum instantaneous wind speed recorded during
   * the observation period. Gusts are typically measured
   * as the highest 3-second average wind speed.
   * 
   * Relationship: windGustKts ≥ windSpeedKts
   * Significance: Important for aviation safety and severe weather warnings
   * 
   * Type: FLOAT
   * Constraints: NULLABLE
   * Unit: Knots (kt)
   * Relationship: >= windSpeedKts when present
   */
  @Column({ nullable: true })
  windGustKts: number;

  /**
   * Visibility Distance in Meters
   * 
   * The greatest horizontal distance at which prominent objects
   * can be seen and identified with the naked eye. Critical
   * parameter for aviation operations and transportation safety.
   * 
   * Range: 0 to 10,000+ meters
   * Special Values: 9999 often indicates "10km or more"
   * Factors: Affected by fog, precipitation, dust, smoke, etc.
   * 
   * Type: FLOAT
   * Constraints: NULLABLE
   * Unit: Meters (m)
   * Minimum: 0
   */
  @Column({ nullable: true })
  visibilityMeters: number;

  /**
   * Barometric Pressure in Kilopascals
   * 
   * The atmospheric pressure measured at the station level.
   * Originally designed for hectopascals (hPa) but implemented
   * as kilopascals (kPa). This is a fundamental parameter for
   * weather analysis and forecasting.
   * 
   * Standard Pressure: ~101.325 kPa (1013.25 hPa) at sea level
   * Range: Typically 87-108 kPa (870-1080 hPa)
   * Note: Variable name suggests hPa but stores kPa values
   * 
   * Type: FLOAT
   * Constraints: NULLABLE
   * Unit: Kilopascals (kPa)
   * Conversion: 1 kPa = 10 hPa = 10 mbar
   */
  @Column({ nullable: true })
  // barometerhPa: number; // Original comment indicates intended unit
  barometerKpa: number;

  /**
   * Flight Category Classification
   * 
   * Aviation weather category based on visibility and ceiling height.
   * Used for quick assessment of flying conditions at airports.
   * 
   * Standard Categories:
   * - VFR (Visual Flight Rules): Good conditions
   * - MVFR (Marginal VFR): Moderate conditions  
   * - IFR (Instrument Flight Rules): Poor conditions
   * - LIFR (Low IFR): Very poor conditions
   * 
   * Type: VARCHAR
   * Constraints: NULLABLE
   * Values: "VFR", "MVFR", "IFR", "LIFR"
   * Purpose: Aviation safety and flight planning
   */
  @Column({ nullable: true })
  flightCategory: string;

  /**
   * Weather Conditions (JSON)
   * 
   * Structured JSON object containing detailed weather conditions
   * such as precipitation, thunderstorms, fog, etc. This flexible
   * format allows storage of complex weather phenomena that don't
   * fit into simple numeric fields.
   * 
   * Example Structure:
   * {
   *   "precipitation": "light rain",
   *   "intensity": "light",
   *   "phenomena": ["rain", "mist"],
   *   "descriptors": ["light", "intermittent"]
   * }
   * 
   * Type: JSON
   * Constraints: NULLABLE
   * Content: Weather phenomena, intensity, descriptors
   */
  @Column({
    type: 'json',
    nullable: true,
  })
  conditions: JSON;

  /**
   * Cloud Information (JSON)
   * 
   * Detailed cloud observations stored as JSON, including
   * cloud layers, coverage, heights, and types. Essential
   * for aviation weather and general meteorological analysis.
   * 
   * Example Structure:
   * {
   *   "layers": [
   *     {
   *       "coverage": "SCT",
   *       "height": 2500,
   *       "type": "cumulus"
   *     }
   *   ]
   * }
   * 
   * Coverage Codes: CLR, FEW, SCT, BKN, OVC
   * 
   * Type: JSON
   * Constraints: NULLABLE
   * Content: Cloud layers, coverage, heights, types
   */
  @Column({
    type: 'json',
    nullable: true,
  })
  clouds: JSON;

  /**
   * Ceiling Information (JSON)
   * 
   * Cloud ceiling data stored as JSON. The ceiling is defined
   * as the height of the lowest broken or overcast cloud layer.
   * Critical for aviation operations and weather analysis.
   * 
   * Example Structure:
   * {
   *   "height": 1500,
   *   "coverage": "BKN",
   *   "unlimited": false
   * }
   * 
   * Note: There's a typo in the original comment ("Celing" should be "Ceiling")
   * 
   * Type: JSON
   * Constraints: NULLABLE
   * Content: Ceiling height, coverage type, unlimited flag
   */
  @Column({
    type: 'json',
    nullable: true,
  })
  ceiling: JSON;

  /**
   * Raw Report Text
   * 
   * The original, unprocessed weather report text as received
   * from the meteorological source. This preserves the complete
   * original data for reference, debugging, and reprocessing.
   * 
   * Examples:
   * - METAR: "METAR OIII 121200Z 09015KT 9999 FEW035 SCT100 18/08 Q1023"
   * - SYNOP: "AAXX 12124 40754 46/// /1508 10181 20108 39765 49765 58003"
   * 
   * Type: TEXT
   * Constraints: NULLABLE
   * Purpose: Data preservation, debugging, reprocessing
   */
  @Column({ nullable: true })
  rawText: string;

  /**
   * Report Type Classification
   * 
   * Identifies the type/format of the meteorological report.
   * This field categorizes the report according to international
   * meteorological standards and formats.
   * 
   * Common Types:
   * - "synop": Surface synoptic observations
   * - "metar": Aviation routine weather reports
   * - "tafor": Terminal aerodrome forecasts
   * - "rafor": Route forecasts
   * - "speci": Special aviation weather reports
   * 
   * Type: VARCHAR
   * Constraints: NOT NULL
   * Purpose: Report classification and processing logic
   */
  @Column()
  type: string;
}
