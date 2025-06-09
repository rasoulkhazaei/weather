import {
  Matches,
  IsNotEmpty,
  IsNumber,
  IsString,
  IsEnum,
  IsOptional,
} from 'class-validator';

export class CreateRegionDto {
  // Region ID
  @IsNotEmpty({ message: 'لطفا region_id را وارد نمایید' })
  @IsNumber({}, { message: 'region_id باید به عدد وارد شود' })
  region_id: number;

  // Region Name (English)
  @IsNotEmpty({ message: 'لطفا نام انگلیسی منطقه را وارد نمایید' })
  @IsString()
  @Matches(/^[A-Za-z\s0-9]+$/, {
    message: 'لطفا نام منطقه را فقط با حروف انگلیسی وارد کنید',
  })
  region_name: string;

  // Region Name (Farsi)
  @IsNotEmpty({ message: 'لطفا نام فارسی منطقه را وارد نمایید' })
  @IsString()
  @Matches(/^[\u0600-\u06FF\s0-9]+$/, {
    message: 'لطفا نام منطقه را به زبان فارسی و عدد وارد کنید',
  })
  region_name_farsi: string;

  // Region Center Latitude
  @IsNotEmpty({ message: 'لطفا عرض جغرافیایی مرکز منطقه را وارد نمایید' })
  @IsNumber({}, { message: 'عرض جغرافیایی باید به عدد وارد شود' })
  region_center_lat: number;

  // Region Center Longitude
  @IsNotEmpty({ message: 'لطفا طول جغرافیایی مرکز منطقه را وارد نمایید' })
  @IsNumber({}, { message: 'طول جغرافیایی باید به عدد وارد شود' })
  region_center_lon: number;

  // Region Type
  @IsNotEmpty({ message: 'لطفا نوع منطقه را وارد نمایید' })
  @IsEnum(['پدافندی', 'استان', 'هواشناسی'], {
    message: 'لطفا نوع منطقه را به صورت پدافندی, استان یا هواشناسی وارد کنید',
  })
  region_type: string;

  // UUID From Geometry Service
  @IsString({ message: 'uuid باید به صورت رشته باشد' })
  @IsOptional()
  uuid: string;
}
