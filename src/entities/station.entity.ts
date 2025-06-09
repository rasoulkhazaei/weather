import { Column, Entity, PrimaryColumn } from 'typeorm';
import { Point } from 'geojson';

@Entity({ name: 'station' })
export class Station {
  // Station Number
  @PrimaryColumn()
  stationno: number;

  // Statuion ID
  @Column({ unique: true })
  stationid: string;

  // Station Name(English)
  @Column()
  stationname: string;

  // Station Name(Farsi)
  @Column()
  stationnamefarsi: string;

  // Privince ID
  @Column()
  provinceid: string;

  // Is the Station Center of State?
  @Column()
  iscenter: boolean;

  // Latitude of Station
  @Column({ type: 'double precision' })
  lat: number;

  // Longtitude of Station
  @Column({ type: 'double precision' })
  lon: number;

  @Column({
    type: 'geometry',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  geom: Point;
}
