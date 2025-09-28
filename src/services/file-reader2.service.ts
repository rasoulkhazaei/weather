import {
  Injectable,
  forwardRef,
  Inject,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import { Synop2Service } from 'src/services/synop2.service';

@Injectable()
export class FileReader2Service implements OnModuleInit, OnModuleDestroy {
  private readonly directoryPath = path.resolve(__dirname, '../../nehaj/synop');

  private lastCheckedFiles: Set<string> = new Set();
  private fileCheckInterval: NodeJS.Timeout;

  constructor(
    @Inject(forwardRef(() => Synop2Service))
    private readonly synop2Service: Synop2Service,
  ) {}

  onModuleInit() {
    console.log('[FileReader2Service] Service initialized.');
    console.log('[FileReader2Service] Watching directory:', this.directoryPath);

    this.checkForNewFiles(); // Run once immediately
    this.fileCheckInterval = setInterval(
      () => this.checkForNewFiles(),
      60 * 1000,
      // 3 * 3600 * 1000, // 3 Hours
    );
  }

  onModuleDestroy() {
    if (this.fileCheckInterval) {
      clearInterval(this.fileCheckInterval);
      console.log('[FileReader2Service] Interval cleared.');
    }
  }

  private async checkForNewFiles(): Promise<string[]> {
    console.log('[FileReader2Service] Checking for new files...');

    try {
      const files = await fs.readdir(this.directoryPath);
      const currentFiles = new Set(files);
      const newFiles = files.filter((file) => !this.lastCheckedFiles.has(file));

      if (newFiles.length === 0) {
        console.log('[FileReader2Service] No new files found.');
        this.lastCheckedFiles = currentFiles;
        return [];
      }

      console.log(
        `[FileReader2Service] Found ${newFiles.length} new file(s):`,
        newFiles,
      );

      const contents = await Promise.all(
        newFiles.map(async (file) => {
          const filePath = path.join(this.directoryPath, file);
          try {
            const data = await fs.readFile(filePath, 'utf8');
            console.log(`[FileReader2Service] Successfully read file: ${file}`);
            return data;
          } catch (error) {
            console.error(
              `[FileReader2Service] Error reading file "${file}": ${error.message}`,
            );
            return null;
          }
        }),
      );

      // به‌روزرسانی set فایل‌های دیده شده
      this.lastCheckedFiles = currentFiles;

      // اجرای عملیات ذخیره اتومات روی دیتابیس
      try {
        await this.synop2Service.saveOnDatabase();
        console.log(
          '[FileReader2Service] Synop2 data merged and saved successfully.',
        );
      } catch (error) {
        console.error('[FileReader2Service] Error saving synop2 data:', error);
      }

      return contents.filter((content): content is string => content !== null);
    } catch (error) {
      console.error(
        '[FileReader2Service] Failed to check new files:',
        error.message,
      );
      return [];
    }
  }

  async getLatestFileData(): Promise<string | null> {
    try {
      const files = await fs.readdir(this.directoryPath);
      if (files.length === 0) {
        console.log('[FileReader2Service] No files in directory.');
        return null;
      }

      const latestFile = files.sort().pop();
      if (!latestFile) {
        console.log('[FileReader2Service] No latest file found.');
        return null;
      }

      const filePath = path.join(this.directoryPath, latestFile);
      const data = await fs.readFile(filePath, 'utf8');
      console.log(`[FileReader2Service] Latest file read: ${latestFile}`);
      return data;
    } catch (error) {
      console.error(
        '[FileReader2Service] Failed to read latest file:',
        error.message,
      );
      return null;
    }
  }
}
