import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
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
  @ApiOperation({ summary: 'Upload raw METAR line(s)' })
  @ApiBody({
    schema: {
      example: { lines: ['METAR OIII 091200Z 00000KT CAVOK 30/10 Q1012='] },
    },
  })
  async uploadMetar(@Body() body: any) {
    const lines: string[] = body?.lines;
    if (!Array.isArray(lines) || !lines.length)
      throw new BadRequestException('lines required');
    const now = Math.floor(Date.now() / 1000);
    const saved = [];
    for (const line of lines) {
      const parsed = await this.metarService.parseMetarLine(line.trim(), now);
      if (parsed)
        saved.push(
          await (this as any).metarService['metarRepository'].save(parsed),
        );
    }
    return saved;
  }

  @Post('tafor')
  @ApiOperation({ summary: 'Upload raw TAFOR block(s)' })
  @ApiBody({ schema: { example: { blocks: ['TAF OIII 091200Z ... ='] } } })
  async uploadTafor(@Body() body: any) {
    return { accepted: Array.isArray(body?.blocks) ? body.blocks.length : 0 };
  }

  @Post('synop')
  @ApiOperation({ summary: 'Upload raw SYNOP code(s)' })
  @ApiBody({ schema: { example: { codes: ['AAXX 09121 ...'] } } })
  async uploadSynop(@Body() body: any) {
    const codes: string[] = body?.codes;
    if (!Array.isArray(codes) || !codes.length)
      throw new BadRequestException('codes required');
    const saved: any[] = [];
    for (const code of codes) {
      const data = await this.synopService.decodeSynop(code);
      if (data) {
        await this.synopService.saveSynopData(data);
        saved.push(data);
      }
    }
    return saved;
  }

  @Post('rafor')
  @ApiOperation({ summary: 'Upload raw RAFOR block(s)' })
  @ApiBody({ schema: { example: { blocks: ['ZCZC\nARFOR ...\n='] } } })
  async uploadRafor(@Body() body: any) {
    return { accepted: Array.isArray(body?.blocks) ? body.blocks.length : 0 };
  }

  @Post('otherdata')
  @ApiOperation({ summary: 'Upload raw OtherData block(s) (SIGMET/AIRMET)' })
  @ApiBody({ schema: { example: { blocks: ['ZCZC\nSIGMET ...\n='] } } })
  async uploadOther(@Body() body: any) {
    return { accepted: Array.isArray(body?.blocks) ? body.blocks.length : 0 };
  }

  @Post('warning')
  @ApiOperation({ summary: 'Upload raw Warning block(s)' })
  @ApiBody({ schema: { example: { blocks: ['ZCZC\n...\n='] } } })
  async uploadWarning(@Body() body: any) {
    return { accepted: Array.isArray(body?.blocks) ? body.blocks.length : 0 };
  }

  @Post('pendag')
  @ApiOperation({ summary: 'Upload raw PENDAG block(s)' })
  @ApiBody({
    schema: {
      example: { blocks: ['ZCZC\nPENDAG OIII 091200Z TEMP/25 ... ='] },
    },
  })
  async uploadPendag(@Body() body: any) {
    return { accepted: Array.isArray(body?.blocks) ? body.blocks.length : 0 };
  }
}
