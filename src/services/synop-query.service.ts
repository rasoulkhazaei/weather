// synop-query.service.ts
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Synop } from '../entities/synop.entity';
import { SynopLog } from '../entities/synop.log.entity';
import { SynopQueryDto, FilterMode } from '../dto/synop-query.dto';

type Payload = SynopQueryDto;

@Injectable()
export class SynopQueryService {
  constructor(
    @InjectRepository(Synop)
    private readonly synopRepo: Repository<Synop>,
    @InjectRepository(SynopLog)
    private readonly synopLogRepo: Repository<SynopLog>,
  ) {}

  // همه ستون‌های جدول synop (مطابق انتیتی که دادی)
  private readonly synopColumns = [
    'station_id',
    'station_name',
    'station_name_farsi',
    'is_center',
    'geom',
    'station_type',
    'timestamp',
    'lowest_cloud_base_min',
    'lowest_cloud_base_max',
    'lowest_cloud_base_quantifier',
    'lowest_cloud_base_code',
    'visibility',
    'cloud_cover',
    'surface_wind_direction',
    'surface_wind_speed',
    'temperature',
    'dewpoint_temperature',
    'station_pressure',
    'sea_level_pressure',
    'pressure_tendency_value',
    'pressure_change',
    'maximum_temperature',
    'minimum_temperature',
    'precipitation_24h_amount',
    'precipitation_24h_time_before_obs',
    'raw_text',
  ] as const;

  // log جدول: علاوه بر ستون‌های بالا، log_id هم هست
  private readonly synopLogColumns = ['log_id', ...this.synopColumns];

  // نوع ستون‌ها برای اعتبارسنجی اپراتورها
  // Numeric Columns
  private readonly numericColumns = new Set([
    'lowest_cloud_base_min',
    'lowest_cloud_base_max',
    'lowest_cloud_base_code',
    'visibility',
    'cloud_cover',
    'surface_wind_direction',
    'surface_wind_speed',
    'temperature',
    'dewpoint_temperature',
    'station_pressure',
    'sea_level_pressure',
    'pressure_tendency_value',
    'pressure_change',
    'maximum_temperature',
    'minimum_temperature',
    'precipitation_24h_amount',
    'precipitation_24h_time_before_obs',
  ]);

  // String Columns
  private readonly stringColumns = new Set([
    'station_name',
    'station_name_farsi',
    'station_type',
    'lowest_cloud_base_quantifier',
    'raw_text',
  ]);

  // Boolean Columns
  private readonly booleanColumns = new Set(['is_center']);

  // Date Columns
  private readonly dateColumns = new Set(['timestamp']);

  // geom رو به عنوان ستون غیر قابل فیلتر (یا فقط select) در نظر می‌گیریم
  private readonly geometryColumns = new Set(['geom']);

  private readonly DEFAULT_LIMIT = 1000;
  private readonly MAX_LIMIT = 20000;

  // helper: بررسی ستون‌های درخواست‌شده برای SELECT
  private validateColumns(columns: string[], allowed: readonly string[]) {
    const allowedSet = new Set(allowed);
    for (const c of columns) {
      if (!allowedSet.has(c)) {
        throw new BadRequestException(`unknown column requested: ${c}`);
      }
    }
  }

  // helper: بررسی و ساخت پارامترها و whereها برای یک repo (synop یا synop_log)
  private buildQueryFromPayload(
    qb,
    payload: Payload,
    allowedColumns: readonly string[],
  ) {
    // select
    if (payload.columns && payload.columns.length > 0) {
      this.validateColumns(payload.columns, allowedColumns);
      // alias fields so getRawMany returns keys as the column names requested
      const selectList = payload.columns.map((col) => {
        if (col === 'timestamp') {
          return `TO_CHAR(synop.${col}, 'YYYY-MM-DD HH24:MI:SS') as "${col}"`;
        }
        return `synop.${col} as "${col}"`;
      });
      qb.select(selectList);
    } else {
      // اگر columns ارسال نشده، همه ستون‌های قابل انتخاب را بگیر (به ترتیب allowedColumns)
      const selectList = allowedColumns.map((col) => {
        if (col === 'timestamp') {
          return `TO_CHAR(synop.${col}, 'YYYY-MM-DD HH24:MI:SS') as "${col}"`;
        }
        return `synop.${col} as "${col}"`;
      });
      qb.select(selectList);
    }

    // station_ids
    if (payload.station_ids && payload.station_ids.length > 0) {
      qb.andWhere('synop.station_id IN (:...station_ids)', {
        station_ids: payload.station_ids,
      });
    }

    // date_range به صورت شرط روی timestamp (اگر موجود باشه)
    if (payload.date_range) {
      if (payload.date_range.from) {
        qb.andWhere('synop.timestamp >= :from', {
          from: payload.date_range.from,
        });
      }
      if (payload.date_range.to) {
        qb.andWhere('synop.timestamp <= :to', { to: payload.date_range.to });
      }
    }

    // dynamic filters
    if (payload.filters) {
      const filterMode = payload.filterMode || FilterMode.AND;

      // OR OPARATOR
      if (filterMode === FilterMode.OR) {
        // برای OR: همه شرط‌ها را در یک عبارت OR جمع می‌کنیم
        const orConditions: string[] = [];
        const orParams: any = {};

        for (const [field, cond] of Object.entries(payload.filters)) {
          if (!allowedColumns.includes(field)) {
            throw new BadRequestException(`unknown filter column: ${field}`);
          }

          const paramBase = field.replace(/\./g, '_');

          // eq
          if ((cond as any).eq !== undefined) {
            const val = (cond as any).eq;
            if (val === null) {
              orConditions.push(`synop.${field} IS NULL`);
            } else {
              orConditions.push(`synop.${field} = :eq_${paramBase}`);
              orParams[`eq_${paramBase}`] = val;
            }
          }

          // neq
          if ((cond as any).neq !== undefined) {
            const val = (cond as any).neq;
            if (val === null) {
              orConditions.push(`synop.${field} IS NOT NULL`);
            } else {
              orConditions.push(`synop.${field} != :neq_${paramBase}`);
              orParams[`neq_${paramBase}`] = val;
            }
          }

          // numeric comparisons
          if (this.numericColumns.has(field)) {
            if ((cond as any).gt !== undefined) {
              orConditions.push(`synop.${field} > :gt_${paramBase}`);
              orParams[`gt_${paramBase}`] = (cond as any).gt;
            }
            if ((cond as any).gte !== undefined) {
              orConditions.push(`synop.${field} >= :gte_${paramBase}`);
              orParams[`gte_${paramBase}`] = (cond as any).gte;
            }
            if ((cond as any).lt !== undefined) {
              orConditions.push(`synop.${field} < :lt_${paramBase}`);
              orParams[`lt_${paramBase}`] = (cond as any).lt;
            }
            if ((cond as any).lte !== undefined) {
              orConditions.push(`synop.${field} <= :lte_${paramBase}`);
              orParams[`lte_${paramBase}`] = (cond as any).lte;
            }
          }

          // string like
          if (
            this.stringColumns.has(field) &&
            (cond as any).like !== undefined
          ) {
            orConditions.push(`synop.${field} LIKE :like_${paramBase}`);
            orParams[`like_${paramBase}`] = (cond as any).like;
          }

          // date comparisons
          if (this.dateColumns.has(field)) {
            if ((cond as any).gt !== undefined) {
              orConditions.push(`synop.${field} > :gt_${paramBase}`);
              orParams[`gt_${paramBase}`] = (cond as any).gt;
            }
            if ((cond as any).gte !== undefined) {
              orConditions.push(`synop.${field} >= :gte_${paramBase}`);
              orParams[`gte_${paramBase}`] = (cond as any).gte;
            }
            if ((cond as any).lt !== undefined) {
              orConditions.push(`synop.${field} < :lt_${paramBase}`);
              orParams[`lt_${paramBase}`] = (cond as any).lt;
            }
            if ((cond as any).lte !== undefined) {
              orConditions.push(`synop.${field} <= :lte_${paramBase}`);
              orParams[`lte_${paramBase}`] = (cond as any).lte;
            }
          }
        }

        // اعمال همه شرط‌ها با OR
        if (orConditions.length > 0) {
          qb.andWhere(`(${orConditions.join(' OR ')})`, orParams);
        }
      }

      // AND OPERATOR
      else {
        for (const [field, cond] of Object.entries(payload.filters)) {
          // اول اطمینان از معتبر بودن ستون
          if (!allowedColumns.includes(field)) {
            throw new BadRequestException(`unknown filter column: ${field}`);
          }

          const paramBase = field.replace(/\./g, '_');

          // برای هر اپراتور معتبر سازی نوع داده و افزودن where مناسب
          // eq (همچنین مقدار null -> IS NULL)
          if ((cond as any).eq !== undefined) {
            const val = (cond as any).eq;
            if (val === null) {
              qb.andWhere(`synop.${field} IS NULL`);
            } else {
              qb.andWhere(`synop.${field} = :eq_${paramBase}`, {
                [`eq_${paramBase}`]: val,
              });
            }
          }

          // neq
          if ((cond as any).neq !== undefined) {
            const val = (cond as any).neq;
            if (val === null) {
              qb.andWhere(`synop.${field} IS NOT NULL`);
            } else {
              qb.andWhere(`synop.${field} != :neq_${paramBase}`, {
                [`neq_${paramBase}`]: val,
              });
            }
          }

          // numeric comparisons: gt, gte, lt, lte
          if (this.numericColumns.has(field)) {
            if ((cond as any).gt !== undefined) {
              qb.andWhere(`synop.${field} > :gt_${paramBase}`, {
                [`gt_${paramBase}`]: (cond as any).gt,
              });
            }
            if ((cond as any).gte !== undefined) {
              qb.andWhere(`synop.${field} >= :gte_${paramBase}`, {
                [`gte_${paramBase}`]: (cond as any).gte,
              });
            }
            if ((cond as any).lt !== undefined) {
              qb.andWhere(`synop.${field} < :lt_${paramBase}`, {
                [`lt_${paramBase}`]: (cond as any).lt,
              });
            }
            if ((cond as any).lte !== undefined) {
              qb.andWhere(`synop.${field} <= :lte_${paramBase}`, {
                [`lte_${paramBase}`]: (cond as any).lte,
              });
            }
          } else if (this.stringColumns.has(field)) {
            // string: only like / eq / neq handled above. like:
            if ((cond as any).like !== undefined) {
              qb.andWhere(`synop.${field} LIKE :like_${paramBase}`, {
                [`like_${paramBase}`]: (cond as any).like,
              });
            }
          } else if (this.booleanColumns.has(field)) {
            // boolean: eq/neq validated earlier. nothing else to add
          } else if (this.dateColumns.has(field)) {
            // date columns: treat gte/lte/gt/lt if provided
            if ((cond as any).gt !== undefined) {
              qb.andWhere(`synop.${field} > :gt_${paramBase}`, {
                [`gt_${paramBase}`]: (cond as any).gt,
              });
            }
            if ((cond as any).gte !== undefined) {
              qb.andWhere(`synop.${field} >= :gte_${paramBase}`, {
                [`gte_${paramBase}`]: (cond as any).gte,
              });
            }
            if ((cond as any).lt !== undefined) {
              qb.andWhere(`synop.${field} < :lt_${paramBase}`, {
                [`lt_${paramBase}`]: (cond as any).lt,
              });
            }
            if ((cond as any).lte !== undefined) {
              qb.andWhere(`synop.${field} <= :lte_${paramBase}`, {
                [`lte_${paramBase}`]: (cond as any).lte,
              });
            }
            if ((cond as any).like !== undefined) {
              // allow LIKE on timestamp string if user wants (not recommended)
              qb.andWhere(
                `CAST(synop.${field} AS TEXT) LIKE :like_${paramBase}`,
                { [`like_${paramBase}`]: (cond as any).like },
              );
            }
          } else if (this.geometryColumns.has(field)) {
            // geom: generally don't allow numeric comparisons; allow eq/null checks handled above
          } else {
            // fallback: try eq/neq/like if provided (safe)
            if ((cond as any).like !== undefined) {
              qb.andWhere(`synop.${field} LIKE :like_${paramBase}`, {
                [`like_${paramBase}`]: (cond as any).like,
              });
            }
            if ((cond as any).gt !== undefined) {
              qb.andWhere(`synop.${field} > :gt_${paramBase}`, {
                [`gt_${paramBase}`]: (cond as any).gt,
              });
            }
            if ((cond as any).gte !== undefined) {
              qb.andWhere(`synop.${field} >= :gte_${paramBase}`, {
                [`gte_${paramBase}`]: (cond as any).gte,
              });
            }
            if ((cond as any).lt !== undefined) {
              qb.andWhere(`synop.${field} < :lt_${paramBase}`, {
                [`lt_${paramBase}`]: (cond as any).lt,
              });
            }
            if ((cond as any).lte !== undefined) {
              qb.andWhere(`synop.${field} <= :lte_${paramBase}`, {
                [`lte_${paramBase}`]: (cond as any).lte,
              });
            }
          }
        }
      }
    }

    // limit
    const limit = payload.limit ?? this.DEFAULT_LIMIT;
    if (limit > this.MAX_LIMIT) {
      throw new BadRequestException(
        `limit exceeded max allowed (${this.MAX_LIMIT})`,
      );
    }
    qb.limit(limit);
  }

  // query for synop (latest table)
  async querySynop(payload: Payload) {
    const qb = this.synopRepo.createQueryBuilder('synop');
    this.buildQueryFromPayload(qb, payload, this.synopColumns);
    const rows = await qb.getRawMany();
    // getRawMany returns objects with keys matching the alias we used ("column_name")
    return rows;
  }

  // query for synop_log (historic table)
  async querySynopLog(payload: Payload) {
    // use synop_log repository but same payload rules; alias still "synop" to reuse builder code
    const qb = this.synopLogRepo.createQueryBuilder('synop');
    this.buildQueryFromPayload(qb, payload, this.synopLogColumns);
    const rows = await qb.getRawMany();
    return rows;
  }
}
