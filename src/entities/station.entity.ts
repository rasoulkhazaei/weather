import { Column, Entity, PrimaryColumn } from 'typeorm';
import { Point } from 'geojson';

@Entity({ name: 'station' })
export class Station {
  // Station Number
  @PrimaryColumn({ name: 'station_no' })
  stationno: number;

  // Station ID
  @Column({ name: 'station_id', unique: true })
  stationid: string;

  // Station Name(English)
  @Column({ name: 'station_name' })
  stationname: string;

  // Station Name(Farsi)
  @Column({ name: 'station_name_farsi' })
  stationnamefarsi: string;

  // Province ID
  @Column({ name: 'province_id' })
  provinceid: string;

  // Is the Station Center of State?
  @Column({ name: 'is_center' })
  iscenter: boolean;

  // Latitude of Station
  @Column({ name: 'lat', type: 'double precision' })
  lat: number;

  // Longitude of Station
  @Column({ name: 'lon', type: 'double precision' })
  lon: number;

  @Column({
    name: 'geom',
    type: 'geometry',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  geom: Point;
}
