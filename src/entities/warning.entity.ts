import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('warning')
export class Warning {
    @PrimaryColumn({ name: 'reportTime', type: 'timestamp' })
    reportTime: Date;

    @PrimaryColumn({ name: 'stationid', type: 'varchar' })
    stationId: string;

    @Column({ name: 'rawtext', type: 'text' })
    rawText: string;
} 