import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('fasha_boltan')
export class FashaBoltan {
  @PrimaryGeneratedColumn()
  id: number;

  // Weather Data - JSON object with region IDs as keys
  // Structure: { "region_id": { "fasha_site_1": { "day1": "description", "day2": "description", "day3": "description" }, "fasha_site_2": { "day1": "description", "day2": "description", "day3": "description" } } }
  @Column({ type: 'json', nullable: true })
  weather_data: Record<
    string,
    {
      fasha_site_1: { day1: string; day2: string; day3: string };
      fasha_site_2: { day1: string; day2: string; day3: string };
    }
  >;

  // Metadata
  @Column()
  timestamp: Date;

  @Column()
  isActive: boolean;

  @Column({ default: false })
  is_backup: boolean;

  @Column({ nullable: true })
  backupDate: Date;
}
