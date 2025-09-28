import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('request_log')
export class RequestLog {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @Column({ length: 8 })
  method: string;

  @Column({ type: 'text' })
  url: string;

  @Column({ type: 'int', nullable: true })
  statusCode: number | null;

  @Column({ type: 'json', nullable: true })
  requestHeaders: Record<string, any> | null;

  @Column({ type: 'json', nullable: true })
  requestBody: any | null;

  @Column({ type: 'json', nullable: true })
  responseBody: any | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  user: string | null;

  @Column({ type: 'varchar', length: 64, nullable: true })
  msgId: string | null;
}
