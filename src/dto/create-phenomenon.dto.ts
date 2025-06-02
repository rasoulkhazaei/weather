import { IsNotEmpty, IsNumber, IsString, Matches } from 'class-validator';

export class CreatePhenomenonDto {
  // id
  @IsNotEmpty({ message: 'لطفا ایدی را وارد کنید' })
  @IsNumber()
  id: number;

  // phid1
  @IsNotEmpty({ message: 'لطفا phid1 را وارد نمایید' })
  @IsString()
  @Matches(/^[a-zA-Z]+$/, {
    message: 'لطفا phid1 را به حروف انگلیسی وارد کنید',
  })
  phid1: string;

  // phid2
  @IsNotEmpty({ message: 'لطفا phid2 را وارد نمایید' })
  @IsString()
  phid2: string;

  // description (in English and Numbers)
  @IsNotEmpty({ message: 'لطفا description را وارد نمایید' })
  @IsString()
  description: string;

  // description_farsi (in Farsi characters and Numbers)
  @IsNotEmpty({ message: 'لطفا description_farsi را وارد نمایید' })
  @IsString()
  @Matches(/^[\u0600-\u06FF\u200C 0-9۰-۹]+$/, {
    message: 'لطفا description_farsi را به زبان فارسی وارد کنید',
  })
  description_farsi: string;

  // icon
  @IsNotEmpty({ message: 'لطفا icon را وارد نمایید' })
  @IsString()
  icon: string;
}
