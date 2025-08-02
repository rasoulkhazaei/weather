import { IsArray, IsString } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * Get Column Data DTO (Data Transfer Object)
 * 
 * This DTO defines the structure and validation rules for requests that
 * need to specify which columns of data should be retrieved from reports.
 * It's designed to support dynamic column selection in report queries.
 * 
 * Purpose:
 * - Validate incoming requests for column-specific data retrieval
 * - Ensure type safety for column name parameters
 * - Support flexible report data querying
 * - Enable selective data fetching to optimize performance
 * 
 * Use Cases:
 * - Custom report generation with specific fields
 * - API endpoints that allow column selection
 * - Data export functionality with field filtering
 * - Performance optimization by fetching only needed columns
 * 
 * Validation Features:
 * - Ensures columnNames is an array
 * - Validates each array element is a string
 * - Automatic type transformation from request data
 * - Input sanitization and validation
 * 
 * Example Usage:
 * POST /reports/columns
 * {
 *   "columnNames": ["temperatureC", "humidity", "windSpeedKts"]
 * }
 */
export class GetColumnDataDto {
  /**
   * Column Names Array
   * 
   * An array of column names that should be retrieved from the report data.
   * Each element must be a valid string representing a column name from
   * the report or period report entities.
   * 
   * Validation Rules:
   * - Must be an array (@IsArray())
   * - Each element must be a string (@IsString({ each: true }))
   * - Automatic type transformation (@Type(() => String))
   * 
   * Valid Column Names (examples):
   * - "id": Report identifier
   * - "stationId": Weather station identifier
   * - "reportTime": Timestamp of the report
   * - "temperatureC": Temperature in Celsius
   * - "dewPointC": Dew point temperature
   * - "humidity": Relative humidity percentage
   * - "windDirection": Wind direction in degrees
   * - "windSpeedKts": Wind speed in knots
   * - "windGustKts": Wind gust speed in knots
   * - "visibilityMeters": Visibility distance in meters
   * - "barometerKpa": Barometric pressure in kilopascals
   * - "flightCategory": Aviation flight category
   * - "conditions": Weather conditions (JSON)
   * - "clouds": Cloud information (JSON)
   * - "ceiling": Ceiling information (JSON)
   * - "rawText": Original report text (if available)
   * - "type": Report type classification
   * 
   * Security Considerations:
   * - Column names should be validated against allowed columns
   * - Prevent SQL injection through column name validation
   * - Consider implementing column access permissions
   * 
   * Performance Considerations:
   * - Fewer columns = faster queries and smaller responses
   * - JSON columns (conditions, clouds, ceiling) may be expensive
   * - Consider caching for frequently requested column combinations
   * 
   * Example Values:
   * - ["temperatureC", "humidity"]: Basic weather data
   * - ["stationId", "reportTime", "type"]: Report metadata
   * - ["windDirection", "windSpeedKts", "windGustKts"]: Wind data
   * - ["conditions", "clouds", "ceiling"]: Detailed weather conditions
   * 
   * @type {string[]} Array of column names to retrieve
   * @validation Must be array of strings, each element validated
   * @transformation Automatic string conversion for each element
   */
  @IsArray()
  @IsString({ each: true })
  @Type(() => String)
  columnNames: string[];
}
