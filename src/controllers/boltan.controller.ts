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
import { BoltanService } from '../services/boltan.service';
import { CreateBoltanDto } from '../dto/create-boltan.dto';
import { Boltan } from '../entities/boltan.entity';

@ApiTags('Boltan Weather Forecast')
@Controller('boltan')
export class BoltanController {
  constructor(private readonly boltanService: BoltanService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new weather forecast report',
    description:
      'Creates a weather forecast report with customizable header fields and weather data for selected regions.',
  })
  @ApiResponse({
    status: 201,
    description: 'Weather forecast created successfully',
    type: Boltan,
  })
  @ApiBody({
    type: CreateBoltanDto,
    description:
      'Weather forecast data with header fields and region weather data',
    examples: {
      example1: {
        summary: 'Complete Weather Forecast Example',
        description:
          'A weather forecast with header fields and weather data for multiple regions',
        value: {
          title_text: 'پیش بینی مناطق پدافندی',
          current_date: 'چهار شنبه ۱۴۰۳/۰۲/۲۶',
          bolton_description:
            'در روزهای آینده شاهد بارش باران در مناطق مختلف کشور خواهیم بود. در مناطق شمالی و غربی احتمال بارش باران و وزش باد شدید وجود دارد.',
          forecast_officer: 'مسئول پیش بینی : سروان میرزاخانی',
          analysis_center_number:
            'شماره مرکز آنالیز : قصری ۲۵۵۷۷ ۲۵۶۳۰ - شهری ۳۳۸۰۴۰۰۶',
          weather_data: {
            '1': {
              day1: {
                temp_high: 24,
                temp_low: 17,
                weather_description: 'کمی ابری تا نیمه ابری و وزش باد',
              },
              day2: {
                temp_high: 26,
                temp_low: 18,
                weather_description: 'آسمان صاف تا کمی ابری',
              },
              day3: {
                temp_high: 28,
                temp_low: 19,
                weather_description: 'آسمان صاف',
              },
            },
            '2': {
              day1: {
                temp_high: 22,
                temp_low: 15,
                weather_description: 'بارش باران و وزش باد',
              },
              day2: {
                temp_high: 24,
                temp_low: 16,
                weather_description: 'کمی ابری',
              },
              day3: {
                temp_high: 26,
                temp_low: 17,
                weather_description: 'آسمان صاف',
              },
            },
            '3': {
              day1: {
                temp_high: 20,
                temp_low: 12,
                weather_description: 'بارش باران',
              },
              day2: {
                temp_high: 22,
                temp_low: 14,
                weather_description: 'کمی ابری',
              },
              day3: {
                temp_high: 24,
                temp_low: 15,
                weather_description: 'آسمان صاف',
              },
            },
          },
        },
      },
    },
  })
  create(@Body() createBoltanDto: CreateBoltanDto): Promise<Boltan> {
    return this.boltanService.create(createBoltanDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all weather forecast reports' })
  @ApiResponse({
    status: 200,
    description: 'List of all weather forecast reports',
    type: [Boltan],
  })
  findAll(): Promise<Boltan[]> {
    return this.boltanService.findAll();
  }

  @Get('regions')
  @ApiOperation({ summary: 'Lookup regions (id, farsi name, type)' })
  getRegions() {
    return this.boltanService.getRegions();
  }

  @Get('regions/lookup')
  @ApiOperation({ summary: 'Search regions by Farsi name' })
  lookup(@Query('q') q: string) {
    if (!q || q.trim().length < 1)
      throw new BadRequestException('q is required');
    return this.boltanService.lookupRegionsByFarsiName(q.trim());
  }

  @Post('upload')
  @ApiOperation({
    summary: 'Upload a JSON boltan and map Farsi region names to IDs',
  })
  @ApiBody({
    description:
      'JSON body following CreateBoltanDto fields; weather_data keys may be Farsi names',
    schema: {
      example: {
        title_text: '...',
        weather_data: {
          تهران: {
            day1: { temp_high: 30, temp_low: 20, weather_description: 'صاف' },
          },
        },
      },
    },
  })
  uploadFromJson(@Body() body: any) {
    if (!body || typeof body !== 'object') {
      throw new BadRequestException('Invalid JSON');
    }
    return this.boltanService.createFromUploadedJson(body);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a weather forecast report by ID' })
  @ApiParam({
    name: 'id',
    description: 'Weather forecast report ID',
    example: '1',
  })
  @ApiResponse({
    status: 200,
    description: 'Weather forecast report found',
    type: Boltan,
  })
  @ApiResponse({
    status: 404,
    description: 'Weather forecast report not found',
  })
  findOne(@Param('id') id: string): Promise<Boltan> {
    return this.boltanService.findOne(+id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a weather forecast report' })
  @ApiParam({
    name: 'id',
    description: 'Weather forecast report ID',
    example: '1',
  })
  @ApiResponse({
    status: 200,
    description: 'Weather forecast report updated successfully',
    type: Boltan,
  })
  @ApiResponse({
    status: 404,
    description: 'Weather forecast report not found',
  })
  @ApiBody({
    type: CreateBoltanDto,
    description: 'Weather forecast update data',
    examples: {
      example1: {
        summary: 'Update Weather Forecast',
        description: 'Update an existing weather forecast with new values',
        value: {
          current_date: 'پنج شنبه ۱۴۰۳/۰۲/۲۷',
          weather_data: {
            '1': {
              day1: {
                temp_high: 26,
                temp_low: 19,
                weather_description: 'آسمان صاف تا کمی ابری',
              },
            },
          },
        },
      },
    },
  })
  update(
    @Param('id') id: string,
    @Body() updateBoltanDto: Partial<CreateBoltanDto>,
  ): Promise<Boltan> {
    return this.boltanService.update(+id, updateBoltanDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a weather forecast report' })
  @ApiParam({
    name: 'id',
    description: 'Weather forecast report ID',
    example: '1',
  })
  @ApiResponse({
    status: 200,
    description: 'Weather forecast report deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Weather forecast report not found',
  })
  remove(@Param('id') id: string): Promise<void> {
    return this.boltanService.remove(+id);
  }
}
