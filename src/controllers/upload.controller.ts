import { BadRequestException, Body, Controller, Post, Query } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags, ApiQuery } from '@nestjs/swagger';
import { MetarService } from '../services/metar.service';
import { TaforService } from '../services/tafor.service';
import { SynopService } from '../services/synop.service';
import { RaforService } from '../services/rafor.service';
import { OtherDataService } from '../services/otherdata.service';
import { WarningService } from '../services/warning.service';
import { PendagService } from '../services/pendag.service';

@ApiTags('Upload')
@Controller('upload')
export class UploadController {
  constructor(
    private readonly metarService: MetarService,
    private readonly taforService: TaforService,
    private readonly synopService: SynopService,
    private readonly raforService: RaforService,
    private readonly otherDataService: OtherDataService,
    private readonly warningService: WarningService,
    private readonly pendagService: PendagService,
  ) {}

  @Post('metar')
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to save parsed METARs to database (default: true)',
  })
  @ApiOperation({ summary: 'Upload raw METAR line(s)' })
  @ApiBody({
    schema: {
      example: { lines: ['METAR OIII 091200Z 00000KT CAVOK 30/10 Q1012='] },
    },
  })
  async uploadMetar(@Body() body: any, @Query('saveToDb') saveToDb: string) {
    const lines: string[] = body?.lines;
    if (!Array.isArray(lines) || !lines.length)
      throw new BadRequestException('lines required');
    
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const now = Math.floor(Date.now() / 1000);
    const saved = [];
    
    for (const line of lines) {
      const parsed = await this.metarService.parseMetarLine(line.trim(), now);
      if (parsed) {
        if (shouldSave) {
          saved.push(
            await (this as any).metarService['metarRepository'].save(parsed),
          );
        } else {
          saved.push(parsed);
        }
      }
    }
    
    return {
      data: saved,
      savedToDb: shouldSave,
      count: saved.length
    };
  }

  @Post('tafor')
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to save parsed TAFORs to database (default: true)',
  })
  @ApiOperation({ summary: 'Upload raw TAFOR block(s)' })
  @ApiBody({ schema: { example: { blocks: ['TAF OIII 091200Z ... ='] } } })
  async uploadTafor(@Body() body: any, @Query('saveToDb') saveToDb: string) {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const blocks = body?.blocks || [];
    
    if (shouldSave) {
      // Implement actual TAFOR parsing and saving logic here
      return { 
        accepted: Array.isArray(blocks) ? blocks.length : 0,
        savedToDb: true,
        message: 'TAFOR parsing and saving not yet implemented'
      };
    } else {
      return { 
        accepted: Array.isArray(blocks) ? blocks.length : 0,
        savedToDb: false,
        message: 'TAFOR parsing only (not saved to DB)'
      };
    }
  }

  @Post('synop')
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to save parsed SYNOPs to database (default: true)',
  })
  @ApiOperation({ summary: 'Upload raw SYNOP code(s)' })
  @ApiBody({ schema: { example: { codes: ['AAXX 09121 ...'] } } })
  async uploadSynop(@Body() body: any, @Query('saveToDb') saveToDb: string) {
    const codes: string[] = body?.codes;
    if (!Array.isArray(codes) || !codes.length)
      throw new BadRequestException('codes required');
    
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const saved: any[] = [];
    
    for (const code of codes) {
      const data = await this.synopService.decodeSynop(code);
      if (data) {
        if (shouldSave) {
          await this.synopService.saveSynopData(data);
        }
        saved.push(data);
      }
    }
    
    return {
      data: saved,
      savedToDb: shouldSave,
      count: saved.length
    };
  }

  @Post('rafor')
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to save parsed RAFORs to database (default: true)',
  })
  @ApiOperation({ summary: 'Upload raw RAFOR block(s)' })
  @ApiBody({ schema: { example: { blocks: ['ZCZC\nARFOR ...\n='] } } })
  async uploadRafor(@Body() body: any, @Query('saveToDb') saveToDb: string) {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const blocks = body?.blocks || [];
    
    if (shouldSave) {
      // Implement actual RAFOR parsing and saving logic here
      return { 
        accepted: Array.isArray(blocks) ? blocks.length : 0,
        savedToDb: true,
        message: 'RAFOR parsing and saving not yet implemented'
      };
    } else {
      return { 
        accepted: Array.isArray(blocks) ? blocks.length : 0,
        savedToDb: false,
        message: 'RAFOR parsing only (not saved to DB)'
      };
    }
  }

  @Post('otherdata')
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to save parsed OtherData to database (default: true)',
  })
  @ApiOperation({ summary: 'Upload raw OtherData block(s) (SIGMET/AIRMET)' })
  @ApiBody({ schema: { example: { blocks: ['ZCZC\nSIGMET ...\n='] } } })
  async uploadOther(@Body() body: any, @Query('saveToDb') saveToDb: string) {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const blocks = body?.blocks || [];
    
    if (shouldSave) {
      // Implement actual OtherData parsing and saving logic here
      return { 
        accepted: Array.isArray(blocks) ? blocks.length : 0,
        savedToDb: true,
        message: 'OtherData parsing and saving not yet implemented'
      };
    } else {
      return { 
        accepted: Array.isArray(blocks) ? blocks.length : 0,
        savedToDb: false,
        message: 'OtherData parsing only (not saved to DB)'
      };
    }
  }

  @Post('warning')
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to save parsed Warnings to database (default: true)',
  })
  @ApiOperation({ summary: 'Upload raw Warning block(s)' })
  @ApiBody({ schema: { example: { blocks: ['ZCZC\n...\n='] } } })
  async uploadWarning(@Body() body: any, @Query('saveToDb') saveToDb: string) {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const blocks = body?.blocks || [];
    
    if (shouldSave) {
      // Implement actual Warning parsing and saving logic here
      return { 
        accepted: Array.isArray(blocks) ? blocks.length : 0,
        savedToDb: true,
        message: 'Warning parsing and saving not yet implemented'
      };
    } else {
      return { 
        accepted: Array.isArray(blocks) ? blocks.length : 0,
        savedToDb: false,
        message: 'Warning parsing only (not saved to DB)'
      };
    }
  }

  @Post('pendag')
  @ApiQuery({
    name: 'saveToDb',
    required: false,
    type: Boolean,
    description: 'Whether to save parsed PENDAGs to database (default: true)',
  })
  @ApiOperation({ summary: 'Upload raw PENDAG block(s)' })
  @ApiBody({
    schema: {
      example: { blocks: ['ZCZC\nPENDAG OIII 091200Z TEMP/25 ... ='] },
    },
  })
  async uploadPendag(@Body() body: any, @Query('saveToDb') saveToDb: string) {
    const shouldSave = saveToDb === undefined ? true : saveToDb === 'true';
    const blocks = body?.blocks || [];
    
    if (shouldSave) {
      // Implement actual PENDAG parsing and saving logic here
      return { 
        accepted: Array.isArray(blocks) ? blocks.length : 0,
        savedToDb: true,
        message: 'PENDAG parsing and saving not yet implemented'
      };
    } else {
      return { 
        accepted: Array.isArray(blocks) ? blocks.length : 0,
        savedToDb: false,
        message: 'PENDAG parsing only (not saved to DB)'
      };
    }
  }
}
