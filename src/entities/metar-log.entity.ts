import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Any,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Point } from 'geojson';

@Entity('metar_log')
export class MetarLog {
  @PrimaryGeneratedColumn({ name: 'id' })
  @ApiProperty()
  id: number;

  @Column({ name: 'stationId', type: 'varchar', nullable: false })
  @ApiProperty()
  stationId: string;

  @Column({ name: 'rawText', type: 'text', nullable: true, default: '' })
  @ApiProperty()
  rawText: string;

  @Column({ name: 'reportTime', type: 'timestamp', nullable: true })
  @ApiProperty()
  reportTime: Date;

  @Column({
    name: 'phenomenons',
    type: 'jsonb',
    nullable: true,
    default: () => "'[]'::jsonb",
  })
  @ApiProperty({ type: String })
  phenomenons: string;

  @Column({
    name: 'clouds',
    type: 'jsonb',
    nullable: true,
    default: () => "'[]'::jsonb",
  })
  @ApiProperty({ type: Any })
  clouds: string | Record<string, any> | any[];

  @Column({
    name: 'isCenter',
    type: 'boolean',
    nullable: false,
    default: false,
  })
  @ApiProperty()
  isCenter: boolean;

  @Column({ name: 'isCAVOK', type: 'boolean', nullable: true, default: false })
  @ApiProperty()
  isCAVOK: boolean;

  @Column({
    name: 'stationNameFarsi',
    type: 'varchar',
    nullable: false,
    default: 'unknown',
  })
  @ApiProperty()
  stationNameFarsi: string;

  @Column({
    name: 'icon',
    type: 'varchar',
    nullable: true,
    default: 'clear-day',
  })
  @ApiProperty()
  icon: string;

  @Column({
    name: 'tafor',
    type: 'varchar',
    nullable: true,
    default: 'NO DATA',
  })
  @ApiProperty()
  tafor: string;

  @Column({
    name: 'geom',
    type: 'geometry',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  @ApiProperty({ nullable: true })
  geom: Point;

  @Column({ name: 'temperature', type: 'double precision', nullable: true })
  @ApiProperty({ nullable: true })
  temperature: number | null;

  @Column({ name: 'dewpoint', type: 'double precision', nullable: true })
  @ApiProperty({ nullable: true })
  dewpoint: number | null;

  @Column({ name: 'windDirection', type: 'int', nullable: true })
  @ApiProperty({ nullable: true })
  windDirection: number | null;

  @Column({ name: 'windSpeed', type: 'int', nullable: true })
  @ApiProperty({ nullable: true })
  windSpeed: number | null;

  @Column({ name: 'windGust', type: 'int', nullable: true })
  @ApiProperty({ nullable: true })
  windGust: number | null;

  @Column({ name: 'visibility', type: 'int', nullable: true })
  @ApiProperty({ nullable: true })
  visibility: number | null;

  @Column({ name: 'pressure', type: 'double precision', nullable: true })
  @ApiProperty({ nullable: true })
  pressure: number | null;

  @CreateDateColumn({
    name: 'movedAt',
    type: 'timestamp',
    nullable: true,

    default: () => 'CURRENT_TIMESTAMP',
  })
  @ApiProperty()
  movedAt: Date;
}
