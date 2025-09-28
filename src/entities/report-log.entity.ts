import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('report_log')
export class ReportLog {
  @PrimaryGeneratedColumn({ name: 'id' })
  id: number;

  @Column({ name: 'type', type: 'varchar' })
  type: string; // metar, tafor, synop, rafor, otherdata, warning, pendag, boltan, fasha_boltan, boltan_5d

  @Column({ name: 'subtype', type: 'varchar', nullable: true })
  subtype?: string | null; // e.g., sigmet/airmet for otherdata

  @Column({ name: 'station_id', type: 'varchar', nullable: true })
  stationId?: string | null;

  @Column({ name: 'region_id', type: 'varchar', nullable: true })
  regionId?: string | null;

  @Column({ name: 'report_time', type: 'timestamp', nullable: true })
  reportTime?: Date | null;

  @Column({ name: 'raw_text', type: 'text', nullable: true })
  rawText?: string | null;

  @Column({ name: 'json_data', type: 'jsonb', nullable: true })
  jsonData?: Record<string, any> | null;

  @Column({ name: 'source', type: 'varchar', nullable: true })
  source?: string | null; // parser, upload, cron, manual

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}



