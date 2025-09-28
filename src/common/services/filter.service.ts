import { Injectable } from '@nestjs/common';
import { Repository, Between, LessThan, MoreThan, MoreThanOrEqual, LessThanOrEqual, In, FindOptionsWhere, Like, ILike, Not } from 'typeorm';

type Operator = 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'between' | 'like' | 'ilike' | 'isNull' | 'isNotNull' | 'regex' | 'iregex';

// Supported data types for conversion
type DataType = 'string' | 'number' | 'boolean' | 'date' | 'json' | 'array' | 'auto';

export interface FilterCondition {
  column: string;
  op: Operator;
  value?: any;
  values?: any[];
  from?: any;
  to?: any;
  dataType?: DataType; // New field for specifying data type
  caseSensitive?: boolean; // For string operations
}

@Injectable()
export class FilterService {
  
  /**
   * Convert value to specified data type
   */
  private convertValue(value: any, targetType: DataType, columnMetadata?: any): any {
    if (value === null || value === undefined) return value;
    
    switch (targetType) {
      case 'string':
        return String(value);
      case 'number':
        const num = Number(value);
        return isNaN(num) ? value : num;
      case 'boolean':
        if (typeof value === 'string') {
          return value.toLowerCase() === 'true' || value === '1';
        }
        return Boolean(value);
      case 'date':
        if (value instanceof Date) return value;
        const date = new Date(value);
        return isNaN(date.getTime()) ? value : date;
      case 'json':
        if (typeof value === 'string') {
          try {
            return JSON.parse(value);
          } catch {
            return value;
          }
        }
        return value;
      case 'array':
        if (Array.isArray(value)) return value;
        if (typeof value === 'string') {
          try {
            return JSON.parse(value);
          } catch {
            return value.split(',').map(v => v.trim());
          }
        }
        return [value];
      case 'auto':
        // Auto-detect based on column metadata or value
        if (columnMetadata) {
          return this.convertValue(value, this.getColumnType(columnMetadata), columnMetadata);
        }
        // Fallback to smart detection
        return this.autoDetectType(value);
      default:
        return value;
    }
  }

  /**
   * Auto-detect data type based on value
   */
  private autoDetectType(value: any): any {
    if (typeof value === 'number') return value;
    if (typeof value === 'boolean') return value;
    if (value instanceof Date) return value;
    if (Array.isArray(value)) return value;
    
    // Try to parse as number
    if (typeof value === 'string') {
      const num = Number(value);
      if (!isNaN(num) && value.trim() !== '') return num;
      
      // Try to parse as date
      const date = new Date(value);
      if (!isNaN(date.getTime())) return date;
      
      // Try to parse as boolean
      if (value.toLowerCase() === 'true' || value.toLowerCase() === 'false') {
        return value.toLowerCase() === 'true';
      }
      
      // Try to parse as JSON
      try {
        const parsed = JSON.parse(value);
        return parsed;
      } catch {
        // Default to string
        return value;
      }
    }
    
    return value;
  }

  /**
   * Get column type from metadata
   */
  public getColumnType(columnMetadata: any): DataType {
    if (!columnMetadata) return 'auto';
    
    // Normalize type into a comparable string; TypeORM may expose function/class or string
    const rawType = columnMetadata.type;
    let type = '' as string;
    if (typeof rawType === 'string') {
      type = rawType.toLowerCase();
    } else if (typeof rawType === 'function') {
      type = (rawType.name || '').toLowerCase();
    } else if (rawType && typeof rawType === 'object' && 'name' in rawType) {
      // @ts-ignore
      type = String(rawType.name).toLowerCase();
    }

    if (columnMetadata.isArray) return 'array';

    if (type.includes('int') || type.includes('float') || type.includes('double') || type.includes('decimal') || type.includes('numeric') || type === 'number') {
      return 'number';
    }
    if (type.includes('bool') || type === 'boolean') return 'boolean';
    if (type.includes('date') || type.includes('time') || type.includes('timestamp') || type === 'date') return 'date';
    if (type.includes('json')) return 'json';
    if (type.includes('array')) return 'array';
    if (type.includes('text') || type.includes('varchar') || type.includes('char') || type === 'string') return 'string';
    
    return 'auto';
  }

  /**
   * Build WHERE clause with enhanced type support
   */
  buildWhere<T>(repo: Repository<T>, conditions: FilterCondition[]): FindOptionsWhere<T> {
    const where: any = {};
    const validColumns = new Set(repo.metadata.columns.map((c) => c.propertyName));
    
    for (const c of conditions || []) {
      if (!validColumns.has(c.column)) continue;
      
      // Get column metadata for type conversion
      const columnMetadata = repo.metadata.columns.find(col => col.propertyName === c.column);
      const targetType = c.dataType || 'auto';
      
      // Convert values based on specified type
      let convertedValue = c.value;
      let convertedValues = c.values;
      let convertedFrom = c.from;
      let convertedTo = c.to;
      
      if (convertedValue !== undefined) {
        convertedValue = this.convertValue(convertedValue, targetType, columnMetadata);
      }
      
      if (convertedValues !== undefined) {
        convertedValues = convertedValues.map(v => this.convertValue(v, targetType, columnMetadata));
      }
      
      if (convertedFrom !== undefined) {
        convertedFrom = this.convertValue(convertedFrom, targetType, columnMetadata);
      }
      
      if (convertedTo !== undefined) {
        convertedTo = this.convertValue(convertedTo, targetType, columnMetadata);
      }
      
      // Build WHERE clause based on operator
      switch (c.op) {
        case 'eq':
          where[c.column] = convertedValue;
          break;
        case 'ne':
          where[c.column] = Not(convertedValue);
          break;
        case 'gt':
          where[c.column] = MoreThan(convertedValue);
          break;
        case 'gte':
          where[c.column] = MoreThanOrEqual(convertedValue);
          break;
        case 'lt':
          where[c.column] = LessThan(convertedValue);
          break;
        case 'lte':
          where[c.column] = LessThanOrEqual(convertedValue);
          break;
        case 'in':
          where[c.column] = In(convertedValues || []);
          break;
        case 'between':
          where[c.column] = Between(convertedFrom, convertedTo);
          break;
        case 'like':
          const likePattern = c.caseSensitive ? `%${convertedValue}%` : `%${convertedValue}%`;
          where[c.column] = c.caseSensitive ? Like(likePattern) : ILike(likePattern);
          break;
        case 'ilike':
          where[c.column] = ILike(`%${convertedValue}%`);
          break;
        case 'isNull':
          where[c.column] = null;
          break;
        case 'isNotNull':
          where[c.column] = Not(null);
          break;
        case 'regex':
          // For PostgreSQL regex support
          where[c.column] = Like(convertedValue);
          break;
        case 'iregex':
          // For PostgreSQL case-insensitive regex
          where[c.column] = ILike(convertedValue);
          break;
      }
    }
    
    return where as FindOptionsWhere<T>;
  }

  /**
   * Get available data types for a specific column
   */
  getColumnDataTypes<T>(repo: Repository<T>, columnName: string): DataType[] {
    const column = repo.metadata.columns.find(col => col.propertyName === columnName);
    if (!column) return [];
    
    const type = this.getColumnType(column);
    const types: DataType[] = [type, 'auto'];
    
    // Add common types that can be converted
    if (type === 'string') {
      types.push('number', 'date', 'boolean', 'json');
    } else if (type === 'number') {
      types.push('string', 'boolean');
    } else if (type === 'date') {
      types.push('string');
    } else if (type === 'boolean') {
      types.push('string', 'number');
    }
    
    return [...new Set(types)];
  }

  /**
   * Validate filter condition with type checking
   */
  validateCondition<T>(repo: Repository<T>, condition: FilterCondition): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    // Check if column exists
    const validColumns = new Set(repo.metadata.columns.map((c) => c.propertyName));
    if (!validColumns.has(condition.column)) {
      errors.push(`Column '${condition.column}' does not exist`);
    }
    
    // Validate operator
    const validOperators: Operator[] = ['eq', 'ne', 'gt', 'gte', 'lt', 'lte', 'in', 'between', 'like', 'ilike', 'isNull', 'isNotNull', 'regex', 'iregex'];
    if (!validOperators.includes(condition.op)) {
      errors.push(`Invalid operator '${condition.op}'. Valid operators: ${validOperators.join(', ')}`);
    }
    
    // Validate required values for specific operators
    if (['eq', 'ne', 'gt', 'gte', 'lt', 'lte', 'like', 'ilike', 'regex', 'iregex'].includes(condition.op) && condition.value === undefined) {
      errors.push(`Operator '${condition.op}' requires a 'value' field`);
    }
    
    if (condition.op === 'in' && (!condition.values || !Array.isArray(condition.values))) {
      errors.push(`Operator 'in' requires a 'values' array field`);
    }
    
    if (condition.op === 'between' && (condition.from === undefined || condition.to === undefined)) {
      errors.push(`Operator 'between' requires both 'from' and 'to' fields`);
    }
    
    // Validate data type
    if (condition.dataType && !['string', 'number', 'boolean', 'date', 'json', 'array', 'auto'].includes(condition.dataType)) {
      errors.push(`Invalid data type '${condition.dataType}'. Valid types: string, number, boolean, date, json, array, auto`);
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
}


