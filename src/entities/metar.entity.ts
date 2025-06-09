import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('metar')
export class Metar {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Index()
  @Column()
  @ApiProperty()
  stationId: string;

  @Column('geometry', {
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  @ApiProperty()
  geom: any;

  @Index()
  @Column()
  @ApiProperty()
  reportTime: Date;

  // Temperature
  @Column({ nullable: true })
  @ApiProperty({ nullable: true })
  temperatureC: number | null;

  // Dew Point
  @Column({ nullable: true })
  @ApiProperty({ nullable: true })
  dewPointC: number | null;

  // Humidity
  @Column({ nullable: true })
  @ApiProperty({ nullable: true })
  humidity: number | null;

  // Wind Data
  @Column({ nullable: true })
  @ApiProperty({ nullable: true })
  windDirection: number | null;

  @Column('double precision', { nullable: true })
  @ApiProperty({ nullable: true })
  windspeed: number | null;

  // Visibility
  @Column({ nullable: true })
  @ApiProperty({ nullable: true })
  visibilityMeters: number | null;

  // Barometer (Pressure)
  @Column({ nullable: true })
  @ApiProperty({ nullable: true })
  pressure: number | null;

  // Flight Category
  @Column({ nullable: true })
  @ApiProperty({ nullable: true })
  flightCategory: string | null;

  // CAVOK
  @Index()
  @Column({ default: false })
  @ApiProperty()
  isCAVOK: boolean;

  // Phenomena and Clouds as JSON
  @Index()
  @Column('text', { default: '[]' })
  @ApiProperty({ type: String, nullable: true })
  phenomenons: string | any[];

  @Index()
  @Column('text', { default: '[]' })
  @ApiProperty({ type: String })
  clouds: string | any[];

  // Raw Text
  @Column('text')
  @ApiProperty({ nullable: true })
  rawText: string | null;

  // Main Text
  @Column('text', { nullable: true })
  @ApiProperty({ nullable: true })
  maintext: string | null;

  // Icon
  @Column({ nullable: true })
  @ApiProperty({ nullable: true })
  icon: string | null;
}
