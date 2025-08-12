import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Station } from './station.entity';

@Entity('pendag')
export class Pendag {
  @PrimaryGeneratedColumn({ name: 'id' })
  id: number;

  @Column({ name: 'station_id', type: 'varchar' })
  stationId: string;

  @Column({ name: 'station_name', type: 'varchar', nullable: true })
  stationName: string;

  @Column({ name: 'station_name_farsi', type: 'varchar', nullable: true })
  stationNameFarsi: string;

  @Column({ name: 'otherdata', type: 'text', nullable: true })
  otherdata: string;

  @Column({ name: 'temperature', type: 'double precision', nullable: true })
  temperature: number;

  @Column({ name: 'reporttime', type: 'timestamp', nullable: true })
  reporttime: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Station, { eager: true })
  @JoinColumn({ name: 'station_id', referencedColumnName: 'station_id' })
  station: Station;
}
