import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('pressure_tendency')
export class PressureTendency {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', unique: true, nullable: true })
  code: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ nullable: true })
  change_chart: string;
}
