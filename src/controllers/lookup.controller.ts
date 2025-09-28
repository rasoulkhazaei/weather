import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { LookupService } from '../services/lookup.service';

@ApiTags('Lookup')
@Controller('lookup')
export class LookupController {
  constructor(private readonly lookupService: LookupService) {}

  @Get('metar')
  @ApiOperation({ summary: 'Lookup METARs' })
  @ApiQuery({ name: 'stationId', required: false, example: 'OIII' })
  @ApiQuery({ name: 'start', required: false, example: '2025-08-01T00:00:00Z' })
  @ApiQuery({ name: 'end', required: false, example: '2025-08-10T00:00:00Z' })
  @ApiQuery({ name: 'limit', required: false, example: 100 })
  lookupMetar(@Query() q: any) {
    return this.lookupService.lookupMetar(q);
  }

  @Get('tafor')
  @ApiOperation({ summary: 'Lookup TAFORs' })
  @ApiQuery({ name: 'stationId', required: false, example: 'OIII' })
  @ApiQuery({ name: 'start', required: false })
  @ApiQuery({ name: 'end', required: false })
  @ApiQuery({ name: 'limit', required: false })
  lookupTafor(@Query() q: any) {
    return this.lookupService.lookupTafor(q);
  }

  @Get('synop')
  @ApiOperation({ summary: 'Lookup SYNOPs (latest) or historic' })
  @ApiQuery({ name: 'stationId', required: false, example: 10123 })
  @ApiQuery({ name: 'start', required: false })
  @ApiQuery({ name: 'end', required: false })
  @ApiQuery({ name: 'historic', required: false, example: false })
  @ApiQuery({ name: 'limit', required: false })
  lookupSynop(@Query() q: any) {
    return this.lookupService.lookupSynop(q);
  }

  @Get('rafor')
  @ApiOperation({ summary: 'Lookup RAFORs' })
  @ApiQuery({ name: 'regionId', required: false, example: '10' })
  @ApiQuery({ name: 'start', required: false })
  @ApiQuery({ name: 'end', required: false })
  @ApiQuery({ name: 'limit', required: false })
  lookupRafor(@Query() q: any) {
    return this.lookupService.lookupRafor(q);
  }

  @Get('warning')
  @ApiOperation({ summary: 'Lookup warnings' })
  @ApiQuery({ name: 'stationId', required: false, example: 'OIII' })
  @ApiQuery({ name: 'start', required: false })
  @ApiQuery({ name: 'end', required: false })
  @ApiQuery({ name: 'limit', required: false })
  lookupWarning(@Query() q: any) {
    return this.lookupService.lookupWarning(q);
  }

  @Get('otherdata')
  @ApiOperation({ summary: 'Lookup other data (SIGMET/AIRMET)' })
  @ApiQuery({ name: 'type', required: false, example: 'sigmet' })
  @ApiQuery({ name: 'start', required: false })
  @ApiQuery({ name: 'end', required: false })
  @ApiQuery({ name: 'limit', required: false })
  lookupOther(@Query() q: any) {
    return this.lookupService.lookupOtherData(q);
  }

  @Get('pendag')
  @ApiOperation({ summary: 'Lookup PENDAGs' })
  @ApiQuery({ name: 'stationId', required: false, example: 'OIII' })
  @ApiQuery({ name: 'start', required: false })
  @ApiQuery({ name: 'end', required: false })
  @ApiQuery({ name: 'limit', required: false })
  lookupPendag(@Query() q: any) {
    return this.lookupService.lookupPendag(q);
  }
}
