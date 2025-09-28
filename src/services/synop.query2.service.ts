import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Synop2 } from '../entities/synop2.entity';
import { SynopLog2 } from '../entities/synop.log2.entity';
import { SynopQueryDto, FilterMode } from '../dto/synop-query.dto';

type Payload = SynopQueryDto;

@Injectable()
export class SynopQuery2Service {
  constructor(
    @InjectRepository(Synop2)
    private readonly synop2Repo: Repository<Synop2>,
    @InjectRepository(SynopLog2)
    private readonly synopLog2Repo: Repository<SynopLog2>,
  ) {}

  // همه ستون‌های جدول synop2
  private readonly synop2Columns = [
    'station_id',
    'station_name',
    'station_name_farsi',
    'is_center',
    'geom',
    'station_type',
    'timestamp',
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
    'raw_text',
  ] as const;

  // log جدول: علاوه بر ستون‌های بالا، log_id هم هست
  private readonly synopLog2Columns = ['log_id', ...this.synop2Columns];

  // نوع ستون‌ها برای اعتبارسنجی اپراتورها
  // Numeric Columns
  private readonly numericColumns = new Set([
    'lowest_cloud_base_min',
    'lowest_cloud_base_max',
    'visibility',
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
    'lowest_cloud_base_code',
    'cloud_cover',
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

  // helper: بررسی و ساخت پارامترها و whereها برای یک repo
  private buildQueryFromPayload(
    qb,
    payload: Payload,
    allowedColumns: readonly string[],
    alias: string = 'synop2',
  ) {
    // select
    if (payload.columns && payload.columns.length > 0) {
      this.validateColumns(payload.columns, allowedColumns);
      const selectList = payload.columns.map((col) => {
        if (col === 'timestamp') {
          return `TO_CHAR(${alias}.${col}, 'YYYY-MM-DD HH24:MI:SS') as "${col}"`;
        }
        return `${alias}.${col} as "${col}"`;
      });
      qb.select(selectList);
    } else {
      const selectList = allowedColumns.map((col) => {
        if (col === 'timestamp') {
          return `TO_CHAR(${alias}.${col}, 'YYYY-MM-DD HH24:MI:SS') as "${col}"`;
        }
        return `${alias}.${col} as "${col}"`;
      });
      qb.select(selectList);
    }

    // station_ids
    if (payload.station_ids && payload.station_ids.length > 0) {
      qb.andWhere(`${alias}.station_id IN (:...station_ids)`, {
        station_ids: payload.station_ids,
      });
    }

    // date_range
    if (payload.date_range) {
      if (payload.date_range.from) {
        qb.andWhere(`${alias}.timestamp >= :from`, {
          from: payload.date_range.from,
        });
      }
      if (payload.date_range.to) {
        qb.andWhere(`${alias}.timestamp <= :to`, {
          to: payload.date_range.to,
        });
      }
    }

    // dynamic filters
    if (payload.filters) {
      const filterMode = payload.filterMode || FilterMode.AND;

      // OR OPERATOR
      if (filterMode === FilterMode.OR) {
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
              orConditions.push(`${alias}.${field} IS NULL`);
            } else {
              orConditions.push(`${alias}.${field} = :eq_${paramBase}`);
              orParams[`eq_${paramBase}`] = val;
            }
          }

          // neq
          if ((cond as any).neq !== undefined) {
            const val = (cond as any).neq;
            if (val === null) {
              orConditions.push(`${alias}.${field} IS NOT NULL`);
            } else {
              orConditions.push(`${alias}.${field} != :neq_${paramBase}`);
              orParams[`neq_${paramBase}`] = val;
            }
          }

          // numeric comparisons
          if (this.numericColumns.has(field)) {
            if ((cond as any).gt !== undefined) {
              orConditions.push(`${alias}.${field} > :gt_${paramBase}`);
              orParams[`gt_${paramBase}`] = (cond as any).gt;
            }
            if ((cond as any).gte !== undefined) {
              orConditions.push(`${alias}.${field} >= :gte_${paramBase}`);
              orParams[`gte_${paramBase}`] = (cond as any).gte;
            }
            if ((cond as any).lt !== undefined) {
              orConditions.push(`${alias}.${field} < :lt_${paramBase}`);
              orParams[`lt_${paramBase}`] = (cond as any).lt;
            }
            if ((cond as any).lte !== undefined) {
              orConditions.push(`${alias}.${field} <= :lte_${paramBase}`);
              orParams[`lte_${paramBase}`] = (cond as any).lte;
            }
          }

          // string like
          if (
            this.stringColumns.has(field) &&
            (cond as any).like !== undefined
          ) {
            orConditions.push(`${alias}.${field} LIKE :like_${paramBase}`);
            orParams[`like_${paramBase}`] = (cond as any).like;
          }

          // date comparisons
          if (this.dateColumns.has(field)) {
            if ((cond as any).gt !== undefined) {
              orConditions.push(`${alias}.${field} > :gt_${paramBase}`);
              orParams[`gt_${paramBase}`] = (cond as any).gt;
            }
            if ((cond as any).gte !== undefined) {
              orConditions.push(`${alias}.${field} >= :gte_${paramBase}`);
              orParams[`gte_${paramBase}`] = (cond as any).gte;
            }
            if ((cond as any).lt !== undefined) {
              orConditions.push(`${alias}.${field} < :lt_${paramBase}`);
              orParams[`lt_${paramBase}`] = (cond as any).lt;
            }
            if ((cond as any).lte !== undefined) {
              orConditions.push(`${alias}.${field} <= :lte_${paramBase}`);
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
          if (!allowedColumns.includes(field)) {
            throw new BadRequestException(`unknown filter column: ${field}`);
          }

          const paramBase = field.replace(/\./g, '_');

          // eq
          if ((cond as any).eq !== undefined) {
            const val = (cond as any).eq;
            if (val === null) {
              qb.andWhere(`${alias}.${field} IS NULL`);
            } else {
              qb.andWhere(`${alias}.${field} = :eq_${paramBase}`, {
                [`eq_${paramBase}`]: val,
              });
            }
          }

          // neq
          if ((cond as any).neq !== undefined) {
            const val = (cond as any).neq;
            if (val === null) {
              qb.andWhere(`${alias}.${field} IS NOT NULL`);
            } else {
              qb.andWhere(`${alias}.${field} != :neq_${paramBase}`, {
                [`neq_${paramBase}`]: val,
              });
            }
          }

          // numeric comparisons
          if (this.numericColumns.has(field)) {
            if ((cond as any).gt !== undefined) {
              qb.andWhere(`${alias}.${field} > :gt_${paramBase}`, {
                [`gt_${paramBase}`]: (cond as any).gt,
              });
            }
            if ((cond as any).gte !== undefined) {
              qb.andWhere(`${alias}.${field} >= :gte_${paramBase}`, {
                [`gte_${paramBase}`]: (cond as any).gte,
              });
            }
            if ((cond as any).lt !== undefined) {
              qb.andWhere(`${alias}.${field} < :lt_${paramBase}`, {
                [`lt_${paramBase}`]: (cond as any).lt,
              });
            }
            if ((cond as any).lte !== undefined) {
              qb.andWhere(`${alias}.${field} <= :lte_${paramBase}`, {
                [`lte_${paramBase}`]: (cond as any).lte,
              });
            }
          } else if (this.stringColumns.has(field)) {
            if ((cond as any).like !== undefined) {
              qb.andWhere(`${alias}.${field} LIKE :like_${paramBase}`, {
                [`like_${paramBase}`]: (cond as any).like,
              });
            }
          } else if (this.booleanColumns.has(field)) {
            // boolean: eq/neq validated earlier. nothing else to add
          } else if (this.dateColumns.has(field)) {
            if ((cond as any).gt !== undefined) {
              qb.andWhere(`${alias}.${field} > :gt_${paramBase}`, {
                [`gt_${paramBase}`]: (cond as any).gt,
              });
            }
            if ((cond as any).gte !== undefined) {
              qb.andWhere(`${alias}.${field} >= :gte_${paramBase}`, {
                [`gte_${paramBase}`]: (cond as any).gte,
              });
            }
            if ((cond as any).lt !== undefined) {
              qb.andWhere(`${alias}.${field} < :lt_${paramBase}`, {
                [`lt_${paramBase}`]: (cond as any).lt,
              });
            }
            if ((cond as any).lte !== undefined) {
              qb.andWhere(`${alias}.${field} <= :lte_${paramBase}`, {
                [`lte_${paramBase}`]: (cond as any).lte,
              });
            }
            if ((cond as any).like !== undefined) {
              qb.andWhere(
                `CAST(${alias}.${field} AS TEXT) LIKE :like_${paramBase}`,
                { [`like_${paramBase}`]: (cond as any).like },
              );
            }
          } else if (this.geometryColumns.has(field)) {
            // geom: generally don't allow numeric comparisons
          } else {
            // fallback
            if ((cond as any).like !== undefined) {
              qb.andWhere(`${alias}.${field} LIKE :like_${paramBase}`, {
                [`like_${paramBase}`]: (cond as any).like,
              });
            }
            if ((cond as any).gt !== undefined) {
              qb.andWhere(`${alias}.${field} > :gt_${paramBase}`, {
                [`gt_${paramBase}`]: (cond as any).gt,
              });
            }
            if ((cond as any).gte !== undefined) {
              qb.andWhere(`${alias}.${field} >= :gte_${paramBase}`, {
                [`gte_${paramBase}`]: (cond as any).gte,
              });
            }
            if ((cond as any).lt !== undefined) {
              qb.andWhere(`${alias}.${field} < :lt_${paramBase}`, {
                [`lt_${paramBase}`]: (cond as any).lt,
              });
            }
            if ((cond as any).lte !== undefined) {
              qb.andWhere(`${alias}.${field} <= :lte_${paramBase}`, {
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

  // query for synop2 (latest table)
  async querySynop2(payload: Payload) {
    const qb = this.synop2Repo.createQueryBuilder('synop2');
    this.buildQueryFromPayload(qb, payload, this.synop2Columns, 'synop2');
    const rows = await qb.getRawMany();
    return rows;
  }

  // query for synop_log2 (historic table)
  async querySynopLog2(payload: Payload) {
    const qb = this.synopLog2Repo.createQueryBuilder('synop2');
    this.buildQueryFromPayload(qb, payload, this.synopLog2Columns, 'synop2');
    const rows = await qb.getRawMany();
    return rows;
  }
}
