import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';

@Injectable()
export class FileReaderService implements OnModuleInit, OnModuleDestroy {
  private readonly directoryPath = path.resolve(
    __dirname,
    '../../havabin/synop',
  );
  private lastCheckedFiles: Set<string> = new Set();
  private fileCheckInterval: NodeJS.Timeout; // Changed from Timer to Timeout

  onModuleInit() {
    this.checkForNewFiles();
    this.fileCheckInterval = setInterval(
      () => this.checkForNewFiles(),
      10 * 1000, // 10 seconds
    );
  }

  onModuleDestroy() {
    if (this.fileCheckInterval) {
      clearInterval(this.fileCheckInterval);
    }
  }

  private async checkForNewFiles(): Promise<string[]> {
    try {
      const files = await fs.readdir(this.directoryPath);
      const currentFiles = new Set(files);
      const newFiles = files.filter((file) => !this.lastCheckedFiles.has(file));

      this.lastCheckedFiles = currentFiles;

      if (newFiles.length === 0) return [];

      const contents = await Promise.all(
        newFiles.map(async (file) => {
          try {
            const filePath = path.join(this.directoryPath, file);
            return await fs.readFile(filePath, 'utf8');
          } catch (error) {
            console.log(`error reading file ${file}: ${error.message}`);
            return null; // Return null instead of void
          }
        }),
      );

      return contents.filter((content): content is string => content !== null);
    } catch (error) {
      throw new Error(`Failed to check new files: ${error.message}`);
    }
  }

  async getLatestFileData(): Promise<string | null> {
    try {
      const files = await fs.readdir(this.directoryPath);
      if (files.length === 0) return null;

      const latestFile = files.sort().pop();
      if (!latestFile) return null;

      const filePath = path.join(this.directoryPath, latestFile);
      return await fs.readFile(filePath, 'utf8');
    } catch (error) {
      throw new Error(`Failed to read file: ${error.message}`);
    }
  }
}
