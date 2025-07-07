import { Injectable } from '@nestjs/common';
import { exec } from 'child_process';
import * as path from 'path';
import { FileReaderService } from './file-reader.service';
@Injectable()
export class SynopService {
  constructor(private readonly fileReaderService: FileReaderService) {}
  decodeSynop(synopCode: string): Promise<any> {
    if (!synopCode || synopCode === 'undefined') {
      return Promise.reject(
        'synopCode is required and must be a valid string.',
      );
    }
    return new Promise((resolve, reject) => {
      const scriptPath = path.join(
        process.cwd(),
        'src/scripts/decode_synop.py',
      );
      const command = `python3 ${scriptPath} "${synopCode}"`;

      exec(command, (error, stdout, stderr) => {
        if (error) {
          console.error('Error executing script:', error.message);
          return reject(error);
        }
        if (stderr) {
          console.error('Python stderr:', stderr);
          // stderr معمولاً برای هشدارهاست، reject لازم نیست
        }

        try {
          const result = JSON.parse(stdout);
          resolve(result);
        } catch (parseError) {
          reject(`Failed to parse JSON: ${parseError}`);
        }
      });
    });
  }
  async saveHavabinFileData() {
    try {
      const fileData = await this.fileReaderService.getLatestFileData();
      console.log('File data received:', fileData);
      // Process the file data as needed
    } catch (error) {
      console.error('Error retrieving file data:', error.message);
    }
  }

  /*
  // Get All Reports (Real Time Data)
  async findAll(): Promise<Metar[]> {}

  // Get Report by id (Real Time Data)
  async findByStationId(stationId: string): Promise<Metar[]> {}

  // Get Column List
  async getAllColumnsList(): Promise<string[]> {}

  // Get Column(s) Data by Column Name(s)
  async getColumnDataByName(columnNames: string[]): Promise<any[]> {}
  */
}
