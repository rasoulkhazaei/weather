import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('metar')
export class Metar {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column({ name: 'station_id' })
  @ApiProperty()
  stationId: string;

  @Column({ name: 'raw_text' })
  @ApiProperty()
  rawText: string;

  @Column({ name: 'report_time' })
  @ApiProperty()
  reportTime: Date;

  @Column({ name: 'phenomenons', type: 'jsonb', default: '[]' })
  @ApiProperty({ type: String })
  phenomenons: string;

  @Column({ name: 'clouds', type: 'jsonb', default: '[]' })
  @ApiProperty({ type: String })
  clouds: string;

  @Column({ name: 'is_center', default: false })
  @ApiProperty()
  isCenter: boolean;

  @Column({ name: 'is_cavok', default: false })
  @ApiProperty()
  isCAVOK: boolean;

  @Column({ name: 'station_name_farsi', default: 'unknown' })
  @ApiProperty()
  stationnamefarsi: string;

  @Column({ name: 'icon', default: 'clear-day' })
  @ApiProperty()
  icon: string;

  @Column({ name: 'tafor', type: 'text', default: 'unknown' })
  @ApiProperty()
  tafor: string;

  @Column({ name: 'geom', type: 'text', nullable: true, default: 'NO DATA' })
  @ApiProperty({ nullable: true })
  geom: string;

  @Column({ name: 'temperature', type: 'float', nullable: true })
  @ApiProperty({ nullable: true })
  temperature: number;

  @Column({ name: 'dewpoint', type: 'float', nullable: true })
  @ApiProperty({ nullable: true })
  dewpoint: number;

  @Column({ name: 'wind_direction', type: 'int', nullable: true })
  @ApiProperty({ nullable: true })
  windDirection: number;

  @Column({ name: 'wind_speed', type: 'int', nullable: true })
  @ApiProperty({ nullable: true })
  windSpeed: number;

  @Column({ name: 'wind_gust', type: 'int', nullable: true })
  @ApiProperty({ nullable: true })
  windGust: number;

  @Column({ name: 'visibility', type: 'int', nullable: true })
  @ApiProperty({ nullable: true })
  visibility: number;

  @Column({ name: 'pressure', type: 'float', nullable: true })
  @ApiProperty({ nullable: true })
  pressure: number;

  @CreateDateColumn({ name: 'created_at' })
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  @ApiProperty()
  updatedAt: Date;
}