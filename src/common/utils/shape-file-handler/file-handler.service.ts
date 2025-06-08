import { Injectable, BadRequestException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { extname, join } from 'path';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { Multer } from 'multer';

@Injectable()
export class FileHandlerService {
  private readonly uploadPath = join(
    __dirname,
    '..',
    '..',
    'uploads',
    'shapefiles',
  );

  constructor() {
    // Ensure directory exists
    if (!existsSync(this.uploadPath)) {
      mkdirSync(this.uploadPath, { recursive: true });
    }
  }

  handleShapefileUpload(file: Express.Multer.File): string {
    const extension = extname(file.originalname);

    // Check if the file is a shapefile
    if (extension !== '.shp') {
      throw new BadRequestException('Only .shp files are allowed');
    }

    const uuidFilename = `${uuidv4()}${extension}`;
    const fullPath = join(this.uploadPath, uuidFilename);

    writeFileSync(fullPath, file.buffer);

    return uuidFilename; // return this to store in file_id
  }
}
