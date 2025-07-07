import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { spawn } from 'child_process';
import * as path from 'path';
import { Synop } from 'src/entities/synop.entity';
import { Repository } from 'typeorm';

@Injectable()
export class SynopService {
  constructor(
    @InjectRepository(Synop)
    private readonly synopRepository: Repository<Synop>,
  ) {}
  // Get All Reports (Real Time Data)
  async findAll(): Promise<Synop[]> {
    return await this.synopRepository.find();
  }

  // Get Report by id (Real Time Data)

  // Get Column List

  // Get Column(s) Data by Column Name(s)

  // Decode Synop data into JSON Format
  decodeSynop(synopCode: string): Promise<any> {
    if (!synopCode || synopCode === 'undefined') {
      return Promise.reject(
        'synopCode is required and must be a valid string.',
      );
    }

    return new Promise((resolve, reject) => {
      const scriptPath = path.resolve(
        '/home/client122/Desktop/a-jose/weather/Production/1 july/src/scripts/decode_synop.py',
      );

      console.log('Executing with spawn:', scriptPath);

      const pythonProcess = spawn('python3', [scriptPath, synopCode]);

      let stdoutData = '';
      let stderrData = '';

      pythonProcess.stdout.on('data', (data) => {
        stdoutData += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        stderrData += data.toString();
      });

      pythonProcess.on('close', (code) => {
        if (code !== 0) {
          console.error('Python exited with error code:', code);
          console.error('stderr:', stderrData);
          return reject(stderrData);
        }

        try {
          const result = JSON.parse(stdoutData);
          resolve(result);
        } catch (parseError) {
          reject(`Failed to parse JSON: ${parseError}`);
        }
      });
    });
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
