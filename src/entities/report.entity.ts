import { Column, Entity, PrimaryColumn, Point, Timestamp } from 'typeorm';
// this is metar entity

@Entity({ name: 'report' })
export class Report {
  // Report ID
  @PrimaryColumn()
  id: number;

  // Station ID
  @Column()
  stationId: string;

  // Geom Point
  @Column({
    type: 'geometry',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  geom: Point;

  // Report Time (YYYY-MM-DD HH:MM:SS)
  @Column({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  reportTime: Timestamp;

  // Temperature in Centigrade(Celsius)
  @Column({ nullable: true })
  temperatureC: number;

  // Dew Point in Centigrade(Celsius)
  @Column({ nullable: true })
  dewPointC: number;

  // Humidity in Percentage
  @Column({ nullable: true })
  humidity: number;

  // Wind Direction in Degrees
  @Column({ nullable: true })
  windDirection: number;

  // Wind Speed in Knots
  @Column({ nullable: true })
  windSpeedKts: number;

  // Wind Gust in Knots
  @Column({ nullable: true })
  windGustKts: number;

  // Visibility in Meters
  @Column({ nullable: true })
  visibilityMeters: number;

  // Barometric Pressure in Hectopascal
  @Column({ nullable: true })
  // barometerhPa: number;
  barometerKpa: number;

  // Flight Category
  @Column({ nullable: true })
  flightCategory: string;

  // Conditions
  @Column({
    type: 'json',
    nullable: true,
  })
  conditions: JSON;

  // Clouds
  @Column({
    type: 'json',
    nullable: true,
  })
  clouds: JSON;

  // Celing
  @Column({
    type: 'json',
    nullable: true,
  })
  ceiling: JSON;

  // Raw Text
  @Column({ nullable: true })
  rawText: string;
}
