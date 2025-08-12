import {
  Injectable,
  forwardRef,
  Inject,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import { SynopService } from 'src/services/synop.service'; // آدرسش رو درست کن اگر لازم بود

@Injectable()
export class FileReaderService implements OnModuleInit, OnModuleDestroy {
  private readonly directoryPath = path.resolve(
    __dirname,
    '../../havabin/synop',
  );

  private lastCheckedFiles: Set<string> = new Set();
  private fileCheckInterval: NodeJS.Timeout;

  constructor(
    @Inject(forwardRef(() => SynopService))
    private readonly synopService: SynopService,
  ) {}

  onModuleInit() {
    console.log('[FileReaderService] Service initialized.');
    console.log('[FileReaderService] Watching directory:', this.directoryPath);

    this.checkForNewFiles(); // Run once immediately
    this.fileCheckInterval = setInterval(
      () => this.checkForNewFiles(),
      3 * 3600 * 1000, // 3 Hours
      // 10 * 1000, // 10 second
    );
  }

  onModuleDestroy() {
    if (this.fileCheckInterval) {
      clearInterval(this.fileCheckInterval);
      console.log('[FileReaderService] Interval cleared.');
    }
  }

  private async checkForNewFiles(): Promise<string[]> {
    console.log('[FileReaderService] Checking for new files...');

    try {
      const files = await fs.readdir(this.directoryPath);
      const currentFiles = new Set(files);
      const newFiles = files.filter((file) => !this.lastCheckedFiles.has(file));

      if (newFiles.length === 0) {
        console.log('[FileReaderService] No new files found.');
        this.lastCheckedFiles = currentFiles;
        return [];
      }

      console.log(
        `[FileReaderService] Found ${newFiles.length} new file(s):`,
        newFiles,
      );

      const contents = await Promise.all(
        newFiles.map(async (file) => {
          const filePath = path.join(this.directoryPath, file);
          try {
            const data = await fs.readFile(filePath, 'utf8');
            console.log(`[FileReaderService] Successfully read file: ${file}`);
            return data;
          } catch (error) {
            console.error(
              `[FileReaderService] Error reading file "${file}": ${error.message}`,
            );
            return null;
          }
        }),
      );

      // به‌روزرسانی set فایل‌های دیده شده
      this.lastCheckedFiles = currentFiles;

      // اجرای عملیات ذخیره اتومات روی دیتابیس
      try {
        await this.synopService.saveOnDatabase();
        console.log(
          '[FileReaderService] Synop data merged and saved successfully.',
        );
      } catch (error) {
        console.error('[FileReaderService] Error saving synop data:', error);
      }

      return contents.filter((content): content is string => content !== null);
    } catch (error) {
      console.error(
        '[FileReaderService] Failed to check new files:',
        error.message,
      );
      return [];
    }
  }

  async getLatestFileData(): Promise<string | null> {
    try {
      const files = await fs.readdir(this.directoryPath);
      if (files.length === 0) {
        console.log('[FileReaderService] No files in directory.');
        return null;
      }

      const latestFile = files.sort().pop();
      if (!latestFile) {
        console.log('[FileReaderService] No latest file found.');
        return null;
      }

      const filePath = path.join(this.directoryPath, latestFile);
      const data = await fs.readFile(filePath, 'utf8');
      console.log(`[FileReaderService] Latest file read: ${latestFile}`);
      return data;
    } catch (error) {
      console.error(
        '[FileReaderService] Failed to read latest file:',
        error.message,
      );
      return null;
    }
  }
}
