import {
  Column,
  Entity,
  PrimaryColumn,
  Point,
  Polygon,
  GeoJSON,
} from 'typeorm';
@Entity({ name: 'region' })
export class Region {
  // Region ID
  @PrimaryColumn()
  region_id: number;

  // Region Name (English)
  @Column({ unique: true })
  region_name: string;

  // Region Name (Farsi)
  @Column({ unique: true })
  region_name_farsi: string;

  // region center coordinates (Latitude)
  @Column({ type: 'double precision' })
  region_center_lat: number;

  // region center coordinates (Longitude)
  @Column({ type: 'double precision' })
  region_center_lon: number;

  // region geom data in WGS84 (4326)
  @Column({
    type: 'geometry',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  geom_point: Point;

  // Region Type
  @Column({ type: 'enum', enum: ['پدافندی', 'استان', 'هواشناسی'] })
  region_type: string;

  // Region Polygon Data (.SHP File Data)
  @Column({
    type: 'geometry',
    spatialFeatureType: 'Polygon',
    srid: 4326, //3857
    nullable: true,
  })
  geom_polygon: Polygon;

  // Region Geom Properties

  @Column({
    type: 'json',
    nullable: true,
  })
  properties: GeoJSON;
}
