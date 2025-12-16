import { Column, Entity, PrimaryColumn } from 'typeorm';
import { Point } from 'geojson';

@Entity({ name: 'station' })
export class Station {
  // Station Number
  @PrimaryColumn()
  station_no: number;

  // Station ID
  @Column({ unique: true, nullable: true })
  station_id: string;

  // Station Name(English)
  @Column({ nullable: true })
  station_name: string;

  // Station Name(Farsi)
  @Column({ nullable: true })
  station_name_farsi: string;

  // Province ID
  @Column({ type: 'int', nullable: true })
  province_id: number;

  // Is the Station Center of State?
  @Column({ nullable: true })
  is_center: boolean;

  // Latitude of Station
  @Column({ type: 'double precision', nullable: true })
  lat: number;

  // Longitude of Station
  @Column({ type: 'double precision', nullable: true })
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
