import { IsString, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBoltanDto {
  // Header Section
  @ApiProperty({
    description: 'Title text (red text on top right)',
    example: 'پیش بینی مناطق پدافندی',
    required: false,
  })
  @IsOptional()
  @IsString()
  title_text?: string;

  @ApiProperty({
    description: 'Current date (red text on top left)',
    example: 'چهار شنبه ۱۴۰۳/۰۲/۲۶',
    required: false,
  })
  @IsOptional()
  @IsString()
  current_date?: string;

  @ApiProperty({
    description: 'Bolton description (black text below red texts)',
    example:
      'در روزهای آینده شاهد بارش باران در مناطق مختلف کشور خواهیم بود. در مناطق شمالی و غربی احتمال بارش باران و وزش باد شدید وجود دارد.',
    required: false,
  })
  @IsOptional()
  @IsString()
  bolton_description?: string;

  // Weather Data - JSON object with region IDs as keys
  @ApiProperty({
    description: 'Weather data for regions. Use region IDs as keys.',
    example: {
      '1': {
        day1: {
          temp_high: 24,
          temp_low: 17,
          weather_description: 'کمی ابری تا نیمه ابری و وزش باد',
        },
        day2: {
          temp_high: 26,
          temp_low: 18,
          weather_description: 'آسمان صاف تا کمی ابری',
        },
        day3: { temp_high: 28, temp_low: 19, weather_description: 'آسمان صاف' },
      },
      '2': {
        day1: {
          temp_high: 22,
          temp_low: 15,
          weather_description: 'بارش باران و وزش باد',
        },
        day2: { temp_high: 24, temp_low: 16, weather_description: 'کمی ابری' },
        day3: { temp_high: 26, temp_low: 17, weather_description: 'آسمان صاف' },
      },
      '3': {
        day1: {
          temp_high: 20,
          temp_low: 12,
          weather_description: 'بارش باران',
        },
        day2: { temp_high: 22, temp_low: 14, weather_description: 'کمی ابری' },
        day3: { temp_high: 24, temp_low: 15, weather_description: 'آسمان صاف' },
      },
    },
    required: false,
  })
  @IsOptional()
  @IsObject()
  weather_data?: Record<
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

  @ApiProperty({
    description: 'Forecast officer (lower left)',
    example: 'مسئول پیش بینی : سروان میرزاخانی',
    required: false,
  })
  @IsOptional()
  @IsString()
  forecast_officer?: string;

  @ApiProperty({
    description: 'Analysis center number (lower left)',
    example: 'شماره مرکز آنالیز : قصری ۲۵۵۷۷ ۲۵۶۳۰ - شهری ۳۳۸۰۴۰۰۶',
    required: false,
  })
  @IsOptional()
  @IsString()
  analysis_center_number?: string;

  @ApiProperty({
    description: 'Is this a backup record?',
    example: false,
    required: false,
  })
  @IsOptional()
  is_backup?: boolean;

  @ApiProperty({
    description: 'Backup date (if this is a backup record)',
    example: '2025-07-30T10:00:00.000Z',
    required: false,
  })
  @IsOptional()
  backupDate?: Date;
}
