import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { createReadStream } from 'fs';

@Injectable()
export class PdfService {
  private readonly baseDir = path.resolve(process.cwd(), 'nehaj', 'bl');

  constructor() {
    if (!fs.existsSync(this.baseDir)) {
      fs.mkdirSync(this.baseDir, { recursive: true });
    }
  }

  private validateFileName(name: string) {
    if (
      !name ||
      name.includes('..') ||
      name.includes('/') ||
      name.includes('\\')
    ) {
      throw new BadRequestException('Invalid file name');
    }
    if (!/\.pdf$/i.test(name)) {
      throw new BadRequestException('File must have .pdf extension');
    }
    // allow only safe characters
    if (!/^[A-Za-z0-9_.\-]+\.pdf$/i.test(name)) {
      throw new BadRequestException('Unsupported characters in file name');
    }
  }

  private inferMeta(filename: string) {
    const base = filename.replace(/\.pdf$/i, '');
    // BL formats
    let m = base.match(/^BL(\d{6})-5days$/i);
    if (m)
      return { type: 'boltan_5d', key: m[1], label: `Boltan 5days ${m[1]}` };
    m = base.match(/^BL(\d{6})-fasha$/i);
    if (m)
      return { type: 'fasha_boltan', key: m[1], label: `Fasha Boltan ${m[1]}` };
    m = base.match(/^BL(\d{6})$/i);
    if (m) return { type: 'boltan', key: m[1], label: `Boltan ${m[1]}` };
    // METAR
    m = base.match(/^METAR\s*(\d{6})Z$/i);
    if (m) return { type: 'metar', key: m[1], label: `METAR ${m[1]}Z` };
    // WARNING/SIGMET
    m = base.match(/^WAR\-SIG(\d{4,6})Z?$/i);
    if (m) return { type: 'warning_sigmet', key: m[1], label: `SIG ${m[1]}` };
    // TAF/RAFOR generic
    if (/^TAF/i.test(base)) return { type: 'tafor', key: base, label: base };
    if (/^RAF|^RAFOR/i.test(base))
      return { type: 'rafor', key: base, label: base };
    return { type: 'unknown', key: base, label: base };
  }

  savePdf(filename: string, buffer: Buffer) {
    this.validateFileName(filename);
    const fullPath = path.join(this.baseDir, filename);
    fs.writeFileSync(fullPath, buffer);
    return { filename };
  }

  listPdfs(type?: string): {
    filename: string;
    type: string;
    label: string;
    size: number;
    mtime: Date;
  }[] {
    const items = fs
      .readdirSync(this.baseDir)
      .filter((f) => f.toLowerCase().endsWith('.pdf'));
    const mapped = items.map((f) => {
      const st = fs.statSync(path.join(this.baseDir, f));
      const meta = this.inferMeta(f);
      return {
        filename: f,
        type: meta.type,
        label: meta.label,
        size: st.size,
        mtime: st.mtime,
      };
    });
    return type ? mapped.filter((i) => i.type === type) : mapped;
  }

  getPdfStream(filename: string) {
    this.validateFileName(filename);
    const fullPath = path.join(this.baseDir, filename);
    if (!fs.existsSync(fullPath)) {
      throw new NotFoundException('File not found');
    }
    return createReadStream(fullPath);
  }
}
