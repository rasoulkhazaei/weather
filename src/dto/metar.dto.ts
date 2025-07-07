// metar.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class MetarDto {
  @ApiProperty({ nullable: true }) stationId: string;
  @ApiProperty({ nullable: true }) reportTime: Date;
  @ApiProperty({ nullable: true }) temperatureC: number;
  @ApiProperty({ nullable: true }) temperatureF: number;
  @ApiProperty({ nullable: true }) dewPointC: number;
  @ApiProperty({ nullable: true }) dewPointF: number;
  @ApiProperty({ nullable: true }) humidity: number;
  @ApiProperty({ nullable: true }) windDirection: number;
  @ApiProperty({ nullable: true }) windspeed: number;
  @ApiProperty({ nullable: true }) pressure: number;
  @ApiProperty({ nullable: true }) visibilityMiles: number;
  @ApiProperty({ nullable: true }) visibilityMeters: number;
  @ApiProperty({ nullable: true }) flightCategory: string;
  @ApiProperty({ type: [Object], nullable: true }) phenomenons: any[];
  @ApiProperty({ type: [Object], nullable: true }) clouds: any[];
  @ApiProperty({ nullable: true }) maintext: string;
  @ApiProperty({ nullable: true }) icon: string;
  @ApiProperty({ nullable: true }) ceiling: any;
  @ApiProperty({ nullable: true }) rawText: string;
  @ApiProperty({ nullable: true }) isCAVOK: boolean;
}
