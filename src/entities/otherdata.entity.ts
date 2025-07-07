import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('otherdata')
export class OtherData {
    @PrimaryColumn({ name: 'type', type: 'varchar' })
    type: string;

    @PrimaryColumn({ name: 'reportTime', type: 'timestamp' })
    reportTime: Date;

    @Column({ name: 'rawtext', type: 'text' })
    rawText: string;
} 