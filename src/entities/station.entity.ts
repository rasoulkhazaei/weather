import { Column, Entity, PrimaryColumn } from 'typeorm';
import { Point } from 'geojson';

@Entity({ name: 'station' })
export class Station {
  // Station Number
  @PrimaryColumn()
  station_no: number;

  // Station ID
  @Column({ unique: true })
  station_id: string;

  // Station Name(English)
  @Column()
  station_name: string;

  // Station Name(Farsi)
  @Column()
  station_name_farsi: string;

  // Province ID
  @Column()
  province_id: string;

  // Is the Station Center of State?
  @Column()
  is_center: boolean;

  // Latitude of Station
  @Column({ name: 'lat', type: 'double precision' })
  lat: number;

  // Longitude of Station
  @Column({ type: 'double precision' })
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
