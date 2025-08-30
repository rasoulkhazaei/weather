import { Injectable, Logger } from '@nestjs/common';
import { spawn } from 'child_process';
import { promisify } from 'util';
import { exec } from 'child_process';
import * as path from 'path';

const execAsync = promisify(exec);

@Injectable()
export class ReportsGeneratorService {
  private readonly logger = new Logger(ReportsGeneratorService.name);

  async generateExampleReports(options: {
    base?: string;
    stations?: string;
    region?: string;
    warnMinutes?: number;
  } = {}, saveToDb: boolean = true) {
    try {
      const scriptPath = path.resolve(process.cwd(), 'src', 'scripts', 'generate_example_reports.py');
      
      // Build command arguments - always use the correct havabin path
      const args: string[] = [];
      // Don't pass --base, let the script use its default path
      if (options.stations) args.push('--stations', options.stations);
      if (options.region) args.push('--region', options.region);
      if (options.warnMinutes) args.push('--warn-minutes', options.warnMinutes.toString());

      this.logger.log(`Running Python script: ${scriptPath} ${args.join(' ')}`);

      // Run the Python script
      const result = await this.runPythonScript(scriptPath, args);
      
      this.logger.log('Example reports generated successfully');
      return {
        success: true,
        message: 'Example reports generated successfully',
        output: result,
        files: this.parseGeneratedFiles(result),
      };
    } catch (error) {
      this.logger.error('Failed to generate example reports', error);
      throw new Error(`Failed to generate example reports: ${error.message}`);
    }
  }

  private async runPythonScript(scriptPath: string, args: string[]): Promise<string> {
    return new Promise((resolve, reject) => {
      const pythonProcess = spawn('python3', [scriptPath, ...args], {
        stdio: ['pipe', 'pipe', 'pipe'],
        cwd: process.cwd(),
      });

      let stdout = '';
      let stderr = '';

      pythonProcess.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      pythonProcess.on('close', (code) => {
        if (code === 0) {
          resolve(stdout);
        } else {
          reject(new Error(`Python script failed with code ${code}: ${stderr}`));
        }
      });

      pythonProcess.on('error', (error) => {
        reject(new Error(`Failed to start Python process: ${error.message}`));
      });
    });
  }

  private parseGeneratedFiles(output: string): string[] {
    const lines = output.split('\n');
    const files: string[] = [];
    
    for (const line of lines) {
      if (line.trim() && !line.startsWith('Created example files:')) {
        files.push(line.trim());
      }
    }
    
    return files;
  }

  async checkPythonAvailability(): Promise<boolean> {
    try {
      await execAsync('python3 --version');
      return true;
    } catch {
      try {
        await execAsync('python --version');
        return true;
      } catch {
        return false;
      }
    }
  }

  async getScriptInfo() {
    const scriptPath = path.resolve(process.cwd(), 'src', 'scripts', 'generate_example_reports.py');
    
    try {
      const { stdout } = await execAsync(`python3 "${scriptPath}" --help`);
      return {
        scriptPath,
        help: stdout,
        available: true,
      };
    } catch (error) {
      return {
        scriptPath,
        help: null,
        available: false,
        error: error.message,
      };
    }
  }
}
