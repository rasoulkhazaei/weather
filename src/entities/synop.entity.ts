import { Entity, PrimaryColumn, Column, BaseEntity, Point } from 'typeorm';

@Entity('weather_report')
export class Synop extends BaseEntity {
  // get data from station table
  @PrimaryColumn()
  station_no: number;

  @Column()
  station_id: string;

  // get data from station table
  @Column()
  station_name: string;

  // get data from station table
  @Column()
  station_name_farsi: string;

  // get data from station table
  @Column()
  is_center: boolean;

  // get data from station table
  @Column({
    name: 'geom',
    type: 'geometry',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  geom: Point;

  // Get from Synop Data
  @Column()
  station_type: string;

  @Column()
  obs_day: number;

  @Column()
  obs_hour: number;

  @Column()
  wind_indicator_value: number;

  @Column()
  wind_indicator_unit: string;

  @Column()
  wind_indicator_estimated: boolean;

  @Column()
  region: string;

  @Column()
  precipitation_indicator_value: number;

  @Column()
  precipitation_in_group_1: boolean;

  @Column()
  precipitation_in_group_3: boolean;

  @Column()
  weather_indicator_value: number;

  @Column()
  weather_indicator_automatic: boolean;

  @Column({ nullable: true })
  lowest_cloud_base_table: string;

  @Column({ nullable: true })
  lowest_cloud_base_min: number;

  @Column({ nullable: true })
  lowest_cloud_base_max: number;

  @Column({ nullable: true })
  lowest_cloud_base_code: number;

  @Column({ nullable: true })
  lowest_cloud_base_unit: string;

  @Column()
  visibility_value: number;

  @Column({ nullable: true })
  visibility_table: string;

  @Column({ nullable: true })
  visibility_code: number;

  @Column({ nullable: true })
  visibility_unit: string;

  @Column()
  cloud_cover_value: number;

  @Column()
  cloud_cover_unit: string;

  @Column()
  cloud_cover_code: number;

  @Column()
  cloud_cover_obscured: boolean;

  @Column()
  wind_direction_value: number;

  @Column()
  wind_direction_unit: string;

  @Column()
  wind_direction_code: number;

  @Column()
  wind_direction_calm: boolean;

  @Column()
  wind_direction_var_all_unknown: boolean;

  @Column()
  wind_speed_value: number;

  @Column()
  wind_speed_unit: string;

  @Column('float')
  air_temperature: number;

  @Column('float')
  dewpoint_temperature: number;

  @Column('float')
  station_pressure: number;

  @Column('float')
  sea_level_pressure: number;

  @Column()
  pressure_tendency_value: number;

  @Column('float')
  pressure_change_value: number;

  @Column()
  pressure_change_unit: string;

  @Column()
  present_weather_value: number;

  @Column()
  present_weather_time_before_obs: number;

  @Column()
  past_weather1: number;

  @Column()
  past_weather2: number;

  @Column()
  low_cloud_type: number;

  @Column()
  middle_cloud_type: number;

  @Column()
  high_cloud_type: number;

  @Column()
  low_cloud_amount: number;

  @Column('float')
  maximum_temperature: number;

  @Column('float')
  minimum_temperature: number;

  @Column()
  precipitation_24h_value: number;

  @Column()
  precipitation_24h_unit: string;

  @Column()
  precipitation_24h_time: number;

  @Column('simple-json')
  cloud_layer: any;

  @Column('simple-array')
  section5: string[];
}
