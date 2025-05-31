// metar.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class MetarDto {
  @ApiProperty() stationId: string;
  @ApiProperty() reportTime: Date;
  @ApiProperty() temperatureC: number;
  @ApiProperty() temperatureF: number;
  @ApiProperty() dewPointC: number;
  @ApiProperty() dewPointF: number;
  @ApiProperty() humidity: number;
  @ApiProperty() windDirection: number;
  @ApiProperty({ nullable: true }) windspeed: number;
  @ApiProperty({ nullable: true }) pressure: number;
  @ApiProperty() visibilityMiles: number;
  @ApiProperty() visibilityMeters: number;
  @ApiProperty() flightCategory: string;
  @ApiProperty({ type: [Object], nullable: true }) phenomenons: any[];
  @ApiProperty({ type: [Object] }) clouds: any[];
  @ApiProperty({ nullable: true }) maintext: string;
  @ApiProperty({ nullable: true }) icon: string;
  @ApiProperty({ nullable: true }) ceiling: any;
  @ApiProperty({ nullable: true }) rawText: string;
  @ApiProperty() isCAVOK: boolean;
}
