import { IsObject, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBoltan5dDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  title_text?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  current_date?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  bolton_description?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  forecast_officer?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  analysis_center_number?: string;

  @ApiProperty({
    description: 'Region keyed 5-day weather data',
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
}
