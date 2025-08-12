import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('boltan_5d')
export class Boltan5D {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  title_text: string;

  @Column({ nullable: true })
  current_date: string;

  @Column({ type: 'text', nullable: true })
  bolton_description: string;

  @Column({ nullable: true })
  forecast_officer: string;

  @Column({ nullable: true })
  analysis_center_number: string;

  // Weather data per region, 5 days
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
      day4: {
        temp_high: number;
        temp_low: number;
        weather_description: string;
      };
      day5: {
        temp_high: number;
        temp_low: number;
        weather_description: string;
      };
    }
  >;

  @Column()
  timestamp: Date;

  @Column()
  isActive: boolean;

  @Column({ default: false })
  is_backup: boolean;

  @Column({ nullable: true })
  backupDate: Date | null;
}
