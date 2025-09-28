import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('report_request')
export class ReportRequest {
  @PrimaryGeneratedColumn({ name: 'id' })
  id: number;

  @Column({ name: 'requester_name', type: 'varchar', length: 100 })
  requesterName: string;

  @Column({ name: 'requester_email', type: 'varchar', length: 100 })
  requesterEmail: string;

  @Column({ name: 'station_id', type: 'varchar', nullable: true })
  stationId: string;

  @Column({ name: 'report_type', type: 'varchar', length: 50 })
  reportType: string;

  @Column({ name: 'description', type: 'text' })
  description: string;

  @Column({ name: 'priority', type: 'varchar', length: 20, default: 'medium' })
  priority: string;

  @Column({ name: 'status', type: 'varchar', length: 20, default: 'pending' })
  status: string;

  @Column({ name: 'assigned_to', type: 'varchar', length: 100, nullable: true })
  assignedTo: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'resolved_at', type: 'timestamp', nullable: true })
  resolvedAt: Date;
}
