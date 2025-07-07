import { IsNotEmpty } from 'class-validator';

export class UploadGeojsonDto {
  @IsNotEmpty({ message: 'فایل الزامی است' })
  file: JSON;
}
