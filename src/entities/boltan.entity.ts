import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, IsNull } from 'typeorm';

@Entity('boltan')
export class Boltan {
  @PrimaryGeneratedColumn()
  id: number;

  // Header Section
  @Column({ nullable: true })
  title_text: string; // Red text on top right

  @Column({ nullable: true })
  current_date: string; // Red text on top left

  @Column({ type: 'text', nullable: true })
  bolton_description: string; // Black description below the red texts

  @Column({ nullable: true })
  forecast_officer: string;

  @Column({ nullable: true })
  analysis_center_number: string;

  // Weather Data - JSON object with region IDs as keys
  // Structure: { "region_id": { "day1": { "temp_high": 24, "temp_low": 17, "weather_description": "..." }, ... } }
  @Column({ type: 'json', nullable: true })
  weather_data: Record<
    string,
    {
      day1: {
        temp_high: number;
        temp_low: number;
        weather_description: string;
      };
      day2: {
        temp_high: number;
        temp_low: number;
        weather_description: string;
      };
      day3: {
        temp_high: number;
        temp_low: number;
        weather_description: string;
      };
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
