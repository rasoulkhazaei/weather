import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('rafor')
export class Rafor {
    @PrimaryColumn()
    regionid: string;

    @PrimaryColumn()
    reportTime: Date;

    @Column({ type: 'text' })
    rawtext: string;
} 