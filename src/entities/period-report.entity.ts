import { Entity, PrimaryColumn, Column, Point, Timestamp } from 'typeorm';

@Entity({ name: 'periodReport' })
export class PeriodReport {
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
  @Column()
  temperatureC: number;

  // Dew Point in Centigrade(Celsius)
  @Column()
  dewPointC: number;

  // Humidity in Percentage
  @Column()
  humidity: number;

  // Wind Direction in Degrees
  @Column()
  windDirection: number;

  // Wind Speed in Knots
  @Column()
  windSpeedKts: number;

  // Wind Gust in Knots
  @Column()
  windGustKts: number;

  // Visibility in Meters
  @Column()
  visibilityMeters: number;

  // Barometric Pressure in Hectopascal
  @Column()
  // barometerhPa: number;
  barometerKpa: number;

  // Flight Category
  @Column()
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
}
