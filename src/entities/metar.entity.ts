import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('metar')
export class Metar {
  @PrimaryGeneratedColumn({ name: 'id' })
  @ApiProperty()
  id: number;

  @Column({
    name: 'stationId',
    type: 'varchar',
    nullable: false,
    default: 'unknown',
  })
  @ApiProperty({ nullable: false })
  stationId: string;

  @Column({ name: 'rawText', type: 'text', nullable: false, default: '' })
  @ApiProperty({ nullable: false })
  rawText: string;

  @Column({ name: 'reportTime', type: 'timestamp', nullable: true })
  @ApiProperty({ nullable: true })
  reportTime: Date;

  @Column({
    name: 'phenomenons',
    type: 'jsonb',
    nullable: false,
    default: () => "'[]'::jsonb",
  })
  @ApiProperty({ type: String })
  phenomenons: string;

  @Column({
    name: 'clouds',
    type: 'jsonb',
    nullable: false,
    default: () => "'[]'::jsonb",
  })
  @ApiProperty({ type: String })
  clouds: string;

  @Column({
    name: 'isCenter',
    type: 'boolean',
    nullable: false,
    default: false,
  })
  @ApiProperty()
  isCenter: boolean;

  @Column({ name: 'isCAVOK', type: 'boolean', nullable: false, default: false })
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
    nullable: false,
    default: 'clear-day',
  })
  @ApiProperty()
  icon: string;

  @Column({
    name: 'tafor',
    type: 'varchar',
    nullable: false,
    default: 'NO DATA',
  })
  @ApiProperty()
  tafor: string;

  @Column({ name: 'geom', type: 'text' })
  @ApiProperty({ nullable: false })
  geom: string;

  @Column({ name: 'temperature', type: 'double precision', nullable: true })
  @ApiProperty({ nullable: true })
  temperature: number;

  @Column({ name: 'dewpoint', type: 'double precision', nullable: true })
  @ApiProperty({ nullable: true })
  dewpoint: number;

  @Column({ name: 'windDirection', type: 'int', nullable: true })
  @ApiProperty({ nullable: true })
  windDirection: number;

  @Column({ name: 'windSpeed', type: 'int', nullable: true })
  @ApiProperty({ nullable: true })
  windSpeed: number;

  @Column({ name: 'windGust', type: 'int', nullable: true })
  @ApiProperty({ nullable: true })
  windGust: number;

  @Column({ name: 'visibility', type: 'int', nullable: true })
  @ApiProperty({ nullable: true })
  visibility: number;

  @Column({ name: 'pressure', type: 'double precision', nullable: true })
  @ApiProperty({ nullable: true })
  pressure: number;

  @CreateDateColumn({
    name: 'createdAt',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updatedAt',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  @ApiProperty()
  updatedAt: Date;
}
