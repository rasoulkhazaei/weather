import { IsObject, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateFashaBoltanDto {
  // Weather Data - JSON object with region IDs as keys
  @ApiProperty({
    description: 'Weather data for regions. Each region has two fasha sites with customizable descriptions for each day.',
    example: {
      "1": {
        "fasha_site_1": {
          "day1": "آسمان صاف و آفتابی",
          "day2": "کمی ابری با وزش باد ملایم",
          "day3": "نیمه ابری"
        },
        "fasha_site_2": {
          "day1": "ابری با احتمال بارش",
          "day2": "آسمان صاف",
          "day3": "کمی ابری"
        }
      },
      "2": {
        "fasha_site_1": {
          "day1": "بارش باران و وزش باد",
          "day2": "کاهش ابر و بهبود آب و هوا",
          "day3": "آسمان صاف"
        },
        "fasha_site_2": {
          "day1": "ابری و بارانی",
          "day2": "کمی ابری",
          "day3": "آفتابی"
        }
      },
      "3": {
        "fasha_site_1": {
          "day1": "مه و کاهش دید",
          "day2": "بهبود شرایط جوی",
          "day3": "آسمان صاف"
        },
        "fasha_site_2": {
          "day1": "ابری و سرد",
          "day2": "کمی ابری و معتدل",
          "day3": "آفتابی و گرم"
        }
      }
    },
    required: false
  })
  @IsOptional()
  @IsObject()
  weather_data?: Record<string, {
    fasha_site_1: { day1: string; day2: string; day3: string };
    fasha_site_2: { day1: string; day2: string; day3: string };
  }>;

  @ApiProperty({
    description: 'Is this a backup record?',
    example: false,
    required: false
  })
  @IsOptional()
  is_backup?: boolean;

  @ApiProperty({
    description: 'Backup date (if this is a backup record)',
    example: '2025-07-30T10:00:00.000Z',
    required: false
  })
  @IsOptional()
  backupDate?: Date;
}