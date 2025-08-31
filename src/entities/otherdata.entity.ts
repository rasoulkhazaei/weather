import { Entity, Column, PrimaryColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('otherdata')
export class OtherData {
  @PrimaryColumn({ name: 'type', type: 'varchar' })
  @ApiProperty()
  type: string;

  @PrimaryColumn({ name: 'reportTime', type: 'timestamp' })
  @ApiProperty()
  reportTime: Date;

  @Column({ name: 'rawtext', type: 'text' })
  @ApiProperty()
  rawText: string;

  @Column({ name: 'stationId', type: 'varchar', nullable: true })
  @ApiProperty({ nullable: true })
  stationId: string;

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
