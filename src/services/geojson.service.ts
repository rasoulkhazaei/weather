import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class GeojsonService {
  handleFile(file: Express.Multer.File) {
    const tempPath = path.join(process.cwd(), 'src', 'temp', file.filename);

    setTimeout(
      () => {
        fs.unlink(tempPath, (err) => {
          if (err) {
            console.error('خطا در حذف فایل:', err);
          }
        });
      },
      5 * 60 * 1000,
    ); // 5 minutes

    const id = path.parse(file.filename).name;
    return { id };
  }
}
