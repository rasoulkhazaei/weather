import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { GeojsonService } from '../services/geojson.service';
import * as path from 'path';
import * as fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('GeoJSON')
@Controller('geojson')
export class GeojsonController {
  constructor(private readonly uploadService: GeojsonService) {}

  @Post()
  @ApiOperation({ summary: 'Upload a GeoJSON file' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(), // استفاده از حافظه به‌جای دیسک
    }),
  )
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('فایلی ارسال نشده است');
    }

    const ext = path.extname(file.originalname);
    const content = file.buffer.toString('utf-8');

    let fileData: any;
    try {
      fileData = JSON.parse(content);
    } catch (err) {
      throw new BadRequestException('فایل JSON معتبر نیست', err);
    }

    const isValidGeoJSON =
      fileData.type === 'FeatureCollection' && Array.isArray(fileData.features);
    if (
      !(ext === '.geojson' || ext === '.geo.json' || ext === '.json') ||
      !isValidGeoJSON
    ) {
      throw new BadRequestException('فقط فایل geojson معتبر مجاز است');
    }

    const filename = `${uuidv4()}${ext}`;
    const tempPath = path.join(process.cwd(), 'src', 'temp');
    if (!fs.existsSync(tempPath)) {
      fs.mkdirSync(tempPath);
    }
    const filePath = path.join(tempPath, filename);
    fs.writeFileSync(filePath, file.buffer);

    // به service می‌فرستیم همراه با نام فایل جدید
    return this.uploadService.handleFile({ ...file, filename });
  }
}

// import {
//   BadRequestException,
//   Controller,
//   Post,
//   UploadedFile,
//   UseInterceptors,
// } from '@nestjs/common';
// import { FileInterceptor } from '@nestjs/platform-express';
// import { diskStorage } from 'multer';
// import { GeojsonService } from './geojson.service';
// import { v4 as uuidv4 } from 'uuid';
// import * as path from 'path';
// import * as fs from 'fs';

// @Controller('geojson')
// export class GeojsonController {
//   constructor(private readonly uploadService: GeojsonService) {}

//   @Post()
//   @UseInterceptors(
//     FileInterceptor('file', {
//       storage: diskStorage({
//         destination: (req, file, cb) => {
//           const tempPath = path.join(process.cwd(), 'src', 'temp');

//           if (!fs.existsSync(tempPath)) {
//             fs.mkdirSync(tempPath);
//           }

//           cb(null, tempPath);
//         },
//         filename: (req, file, cb) => {
//           try {
//             const ext = path.extname(file.originalname); // پسوند فایل
//             const fileData = JSON.parse(file.buffer.toString());

//             // check if the file is a valid GeoJSON by it's name
//             if (ext == '.geojson' || ext == '.geo.json' || ext == '.json') {
//               // check if the file is a valid GeoJSON by it's content
//               const isValidGeoJSON =
//                 fileData.type === 'FeatureCollection' && fileData.features;
//               if (ext == '.json' || !isValidGeoJSON) {
//                 throw new BadRequestException('فقط فایل geojson مجاز است');
//               }
//               // file is valid GeoJSON
//               else {
//                 const filename = `${uuidv4()}${ext}`; // uuid + پسوند
//                 return cb(null, filename);
//               }
//             }
//             // file is Not valid GeoJSON
//             else {
//               console.log(ext);
//               throw new BadRequestException('فقط فایل geojson مجاز است');
//             }
//           } catch (error) {
//             console.error('خطا در ایجاد فایل:', error);
//           }
//         },
//       }),
//     }),
//   )
//   uploadFile(@UploadedFile() file: Express.Multer.File) {
//     return this.uploadService.handleFile(file);
//   }
// }
