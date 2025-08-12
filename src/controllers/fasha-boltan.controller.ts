import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import { FashaBoltanService } from '../services/fasha-boltan.service';
import { CreateFashaBoltanDto } from '../dto/create-fasha-boltan.dto';
import { FashaBoltan } from '../entities/fasha-boltan.entity';

@ApiTags('Fasha Boltan Weather Forecast')
@Controller('fasha_boltan')
export class FashaBoltanController {
  constructor(private readonly fashaBoltanService: FashaBoltanService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new fasha boltan weather forecast',
    description:
      'Creates a fasha boltan weather forecast with weather data for regions. Each region has two fasha sites with customizable descriptions for each day.',
  })
  @ApiResponse({
    status: 201,
    description: 'Fasha boltan weather forecast created successfully',
    type: FashaBoltan,
  })
  @ApiBody({
    type: CreateFashaBoltanDto,
    description: 'Fasha boltan weather forecast data with region weather data',
    examples: {
      example1: {
        summary: 'Complete Fasha Boltan Weather Forecast Example',
        description:
          'A fasha boltan weather forecast with weather data for multiple regions, each having two fasha sites',
        value: {
          weather_data: {
            '1': {
              fasha_site_1: {
                day1: 'آسمان صاف و آفتابی',
                day2: 'کمی ابری با وزش باد ملایم',
                day3: 'نیمه ابری',
              },
              fasha_site_2: {
                day1: 'ابری با احتمال بارش',
                day2: 'آسمان صاف',
                day3: 'کمی ابری',
              },
            },
            '2': {
              fasha_site_1: {
                day1: 'بارش باران و وزش باد',
                day2: 'کاهش ابر و بهبود آب و هوا',
                day3: 'آسمان صاف',
              },
              fasha_site_2: {
                day1: 'ابری و بارانی',
                day2: 'کمی ابری',
                day3: 'آفتابی',
              },
            },
            '3': {
              fasha_site_1: {
                day1: 'مه و کاهش دید',
                day2: 'بهبود شرایط جوی',
                day3: 'آسمان صاف',
              },
              fasha_site_2: {
                day1: 'ابری و سرد',
                day2: 'کمی ابری و معتدل',
                day3: 'آفتابی و گرم',
              },
            },
          },
        },
      },
    },
  })
  create(
    @Body() createFashaBoltanDto: CreateFashaBoltanDto,
  ): Promise<FashaBoltan> {
    return this.fashaBoltanService.create(createFashaBoltanDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all fasha boltan weather forecast reports' })
  @ApiResponse({
    status: 200,
    description: 'List of all fasha boltan weather forecast reports',
    type: [FashaBoltan],
  })
  findAll(): Promise<FashaBoltan[]> {
    return this.fashaBoltanService.findAll();
  }

  @Get('regions')
  @ApiOperation({ summary: 'Lookup regions (id, farsi name, type)' })
  getRegions() {
    return this.fashaBoltanService.getRegions();
  }

  @Get('regions/lookup')
  @ApiOperation({ summary: 'Search regions by Farsi name' })
  lookup(@Query('q') q: string) {
    if (!q || q.trim().length < 1)
      throw new BadRequestException('q is required');
    return this.fashaBoltanService.lookupRegionsByFarsiName(q.trim());
  }

  @Post('upload')
  @ApiOperation({
    summary: 'Upload a JSON fasha boltan with Farsi region names',
  })
  @ApiBody({
    description: 'JSON with weather_data keyed by Farsi region names',
    schema: {
      example: {
        weather_data: {
          تهران: {
            fasha_site_1: { day1: 'صاف', day2: 'صاف', day3: 'صاف' },
            fasha_site_2: { day1: 'ابری', day2: 'نیمه ابری', day3: 'صاف' },
          },
        },
      },
    },
  })
  uploadFromJson(@Body() body: any) {
    if (!body || typeof body !== 'object')
      throw new BadRequestException('Invalid JSON');
    return this.fashaBoltanService.createFromUploadedJson(body);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a fasha boltan weather forecast report by ID' })
  @ApiParam({
    name: 'id',
    description: 'Fasha boltan weather forecast report ID',
    example: '1',
  })
  @ApiResponse({
    status: 200,
    description: 'Fasha boltan weather forecast report found',
    type: FashaBoltan,
  })
  @ApiResponse({
    status: 404,
    description: 'Fasha boltan weather forecast report not found',
  })
  findOne(@Param('id') id: string): Promise<FashaBoltan> {
    return this.fashaBoltanService.findOne(+id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a fasha boltan weather forecast report' })
  @ApiParam({
    name: 'id',
    description: 'Fasha boltan weather forecast report ID',
    example: '1',
  })
  @ApiResponse({
    status: 200,
    description: 'Fasha boltan weather forecast report updated successfully',
    type: FashaBoltan,
  })
  @ApiResponse({
    status: 404,
    description: 'Fasha boltan weather forecast report not found',
  })
  @ApiBody({
    type: CreateFashaBoltanDto,
    description: 'Fasha boltan weather forecast update data',
    examples: {
      example1: {
        summary: 'Update Fasha Boltan Weather Forecast',
        description:
          'Update an existing fasha boltan weather forecast with new values',
        value: {
          weather_data: {
            '1': {
              fasha_site_1: {
                day1: 'آسمان صاف و گرم',
                day2: 'کمی ابری',
                day3: 'آفتابی',
              },
              fasha_site_2: {
                day1: 'ابری',
                day2: 'بارش پراکنده',
                day3: 'صاف',
              },
            },
          },
        },
      },
    },
  })
  update(
    @Param('id') id: string,
    @Body() updateFashaBoltanDto: Partial<CreateFashaBoltanDto>,
  ): Promise<FashaBoltan> {
    return this.fashaBoltanService.update(+id, updateFashaBoltanDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a fasha boltan weather forecast report' })
  @ApiParam({
    name: 'id',
    description: 'Fasha boltan weather forecast report ID',
    example: '1',
  })
  @ApiResponse({
    status: 200,
    description: 'Fasha boltan weather forecast report deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Fasha boltan weather forecast report not found',
  })
  remove(@Param('id') id: string): Promise<void> {
    return this.fashaBoltanService.remove(+id);
  }
}
