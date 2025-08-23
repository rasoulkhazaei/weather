import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Point } from 'geojson';

@Entity({ name: 'metar-from-synop' })
export class MetarFromSynop {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  stationId: string;

  @Column({ nullable: true })
  stationName: string;

  @Column({ nullable: true })
  stationNameFarsi: string;

  @Column({ default: false })
  isCenter: boolean;

  @Column({
    name: 'geom',
    type: 'geometry',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  geom: Point;

  @Column({ nullable: true })
  reportTime: Date;

  @Column({ type: 'float', nullable: true })
  temperatureC: number;

  @Column({ type: 'float', nullable: true })
  dewPointC: number;

  @Column({ type: 'int', nullable: true })
  windDirection: number;

  @Column({ type: 'int', nullable: true })
  windSpeedKts: number;

  @Column({ type: 'int', nullable: true })
  visibilityMeters: number;

  @Column({ type: 'float', nullable: true })
  pressure: number;

  @Column({ type: 'json', nullable: true })
  cloud: {
    lowestCloudBaseMin: number;
    lowestCloudBaseMax: number;
    lowestCloudBaseCode: string;
  };
  @Column({ nullable: true })
  rawText: string;
}
