import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('warning')
export class Warning {
    @PrimaryColumn({ name: 'reportTime', type: 'timestamp' })
    reportTime: Date;

    @PrimaryColumn({ name: 'stations', type: 'varchar' })
    stations: string;

    @Column({ name: 'rawtext', type: 'text' })
    rawText: string;

    @Column({ name: 'validTime', type: 'timestamp' })
    validTime: Date;
} 