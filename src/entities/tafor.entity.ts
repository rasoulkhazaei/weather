import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('tafor')
export class Tafor {
    @PrimaryColumn({ name: 'stationid' })
    stationId: string;

    @PrimaryColumn({ name: 'reportTime' })
    reportTime: Date;

    @Column({ name: 'rawtext', type: 'text' })
    rawText: string;
} 