import { Injectable } from '@nestjs/common';
import { exec } from 'child_process';
import * as path from 'path';

@Injectable()
export class SynopService {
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
}
