import { Injectable } from '@nestjs/common';

@Injectable()
export class DataGeneratorService {
  generateRandomData() {
    // Random Flight Category
    const rfc = ['Millitary', 'Freight', 'Passenger'];
    const sId = ['OITT', 'OSTT', 'OGTT'];
    return {
      id: Math.floor(Math.random() * 10000),
      stationId: sId[Math.floor(Math.random() * 3)],
      geom: null,
      reportTime: new Date(new Date().setSeconds(0, 0)),
      temperatureC: Math.floor(Math.random() * 100),
      dewPointC: Math.floor(Math.random() * 100),
      humidity: Math.floor(Math.random() * 100),
      windDirection: Math.floor(Math.random() * 360),
      windSpeedKts: Math.floor(Math.random() * 120),
      windGustKts: Math.floor(Math.random() * 160),
      visibilityMeters: Math.floor(Math.random() * 10000),
      barometerKpa: Math.floor(Math.random() * 100),
      flightCategory: rfc[Math.floor(Math.random() * 3)],
      conditions: null,
      clouds: null,
      ceiling: null,
    };
  }
}
