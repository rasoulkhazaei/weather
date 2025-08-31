import { Entity, Column, PrimaryColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('tafor')
export class Tafor {
  @PrimaryColumn({ name: 'stationid' })
  @ApiProperty()
  stationId: string;

  @PrimaryColumn({ name: 'reportTime' })
  @ApiProperty()
  reportTime: Date;

  @Column({ name: 'rawtext', type: 'text' })
  @ApiProperty()
  rawText: string;

  @Column({
    name: 'geom',
    type: 'geometry',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  @ApiProperty({ nullable: true })
  geom: any;
}
