import {
  IsString,
  IsNumber,
  IsBoolean,
  Matches,
  Min,
  Max,
  IsNotEmpty,
  ValidateIf,
} from 'class-validator';

export class CreateStationDto {
  // Station Number
  @IsNotEmpty({ message: 'لطفا stationno را وارد نمایید' })
  @IsNumber({}, { message: 'stationno باید به عدد وارد شود' })
  @Min(10000, { message: 'stationno باید دقیقا ۵ رقم باشد' })
  @Max(99999, { message: 'stationno باید دقیقا ۵ رقم باشد' })
  station_no: number;

  // Station ID
  @IsNotEmpty({ message: 'لطفا شناسه ایستگاه را وارد نمایید' })
  @IsString()
  @Matches(/^[A-Za-z ]+$/, {
    message: 'لطفا شناسه ایستگاه را فقط با حروف انگلیسی وارد کنید',
  })
  station_id: string;

  // Station Name(English)
  @IsNotEmpty({ message: 'لطفا نام انگلیسی ایستگاه را وارد نمایید' })
  @IsString()
  // @Matches(/^[A-Za-z ]+$/, {
  //   message: 'لطفا نام ایستگاه را فقط با حروف انگلیسی وارد کنید',
  // })
  station_name: string;

  // Station Name(Farsi)
  @IsNotEmpty({ message: 'لطفا نام فارسی ایستگاه را وارد نمایید' })
  @IsString()
  // @Matches(/^[\u0600-\u06FF\s\u200C]+$/, {
  //   message: 'لطفا نام ایستگاه را به زبان فارسی وارد کنید',
  // })
  station_name_farsi: string;

  // Province ID (required only if station is not a center)
  @ValidateIf((o) => o.is_center === false)
  @IsNotEmpty({ message: 'لطفا شناسه استان را وارد نمایید' })
  @IsNumber({}, { message: 'شناسه استان باید عدد باشد' })
  province_id: number;

  // Aya in station markaz ostan ast?
  @IsNotEmpty({ message: 'لطفا وضعیت مرکزیت ایستگاه را وارد نمایید' })
  @IsBoolean()
  is_center: boolean;

  // Latitude
  @IsNotEmpty({ message: 'لطفا عرض جغرافیایی ایستگاه را وارد نمایید' })
  @IsNumber()
  @Min(-90, { message: 'Latitude باید بین -90 الی 90 باشد' })
  @Max(90, { message: 'Latitude باید بین -90 الی 90 باشد' })
  lat: number;

  // Longitude
  @IsNotEmpty({ message: 'لطفا طول جغرافیایی ایستگاه را وارد نمایید' })
  @IsNumber()
  @Min(-180, { message: 'Longitude باید بین -180 الی 180 باشد' })
  @Max(180, { message: 'Longitude باید بین -180 الی 180 باشد' })
  lon: number;
}
