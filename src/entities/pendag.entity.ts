import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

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

  // Note: No foreign key constraint - stationId is stored as string and resolved manually
}
