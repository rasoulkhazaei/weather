import { Entity, PrimaryGeneratedColumn, Column, Timestamp } from 'typeorm';
import { Point } from 'geojson';

@Entity('synop-log2')
export class SynopLog2 {
  @PrimaryGeneratedColumn()
  log_id: number;

  // From Station Table
  @Column({ nullable: true })
  station_name: string;
  @Column({ nullable: true })
  station_name_farsi: string;
  @Column({ nullable: true })
  is_center: boolean;
  @Column({
    name: 'geom',
    type: 'geometry',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  geom: Point;

  // from Synop Data + (Station_id)  also
  @Column()
  station_id: number;

  @Column()
  station_type: string;

  @Column({ nullable: true })
  timestamp: Date;

  @Column({ type: 'float', nullable: true })
  lowest_cloud_base_min: number;

  @Column({ type: 'float', nullable: true })
  lowest_cloud_base_max: number;

  @Column({ nullable: true })
  lowest_cloud_base_code: string;

  @Column({ type: 'int', nullable: true })
  visibility: number;

  @Column({ nullable: true })
  cloud_cover: string;

  @Column({ type: 'int', nullable: true })
  surface_wind_direction: number;

  @Column({ type: 'int', nullable: true })
  surface_wind_speed: number;

  @Column({ type: 'float', nullable: true })
  temperature: number;

  @Column({ type: 'float', nullable: true })
  dewpoint_temperature: number;

  @Column({ type: 'float', nullable: true })
  station_pressure: number;

  @Column({ type: 'float', nullable: true })
  sea_level_pressure: number;

  @Column({ type: 'int', nullable: true })
  pressure_tendency_value: number;

  @Column({ type: 'float', nullable: true })
  pressure_change: number;

  @Column({ type: 'float', nullable: true })
  maximum_temperature: number;

  @Column({ type: 'float', nullable: true })
  minimum_temperature: number;

  @Column({ type: 'float', nullable: true })
  precipitation_24h_amount: number;

  @Column({ type: 'int', nullable: true })
  precipitation_24h_time_before_obs: number;

  @Column({ nullable: true })
  raw_code: string;

  @Column({ nullable: true })
  raw_text: string;
}
