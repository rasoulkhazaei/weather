import { Injectable } from '@nestjs/common';
import { DataSource, QueryRunner } from 'typeorm';

export interface ColumnInfo {
  columnName: string;
  dataType: string;
  isNullable: boolean;
  columnDefault: string | null;
  characterMaximumLength: number | null;
  numericPrecision: number | null;
  numericScale: number | null;
}

export interface TypeChangeRequest {
  tableName: string;
  columnName: string;
  newType: string;
  options?: {
    length?: number;
    precision?: number;
    scale?: number;
    nullable?: boolean;
    default?: string;
  };
}

export interface TypeChangeResult {
  success: boolean;
  message: string;
  oldType?: string;
  newType?: string;
  warnings?: string[];
}

@Injectable()
export class ColumnTypeService {
  constructor(private dataSource: DataSource) {}

  /**
   * Get all columns and their types for a specific table
   */
  async getTableColumns(tableName: string): Promise<ColumnInfo[]> {
    const queryRunner = this.dataSource.createQueryRunner();
    
    try {
      await queryRunner.connect();
      
      const columns = await queryRunner.query(`
        SELECT 
          column_name as "columnName",
          data_type as "dataType",
          is_nullable as "isNullable",
          column_default as "columnDefault",
          character_maximum_length as "characterMaximumLength",
          numeric_precision as "numericPrecision",
          numeric_scale as "numericScale"
        FROM information_schema.columns 
        WHERE table_name = $1 
        ORDER BY ordinal_position
      `, [tableName]);

      return columns;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Get all tables in the database
   */
  async getAllTables(): Promise<string[]> {
    const queryRunner = this.dataSource.createQueryRunner();
    
    try {
      await queryRunner.connect();
      
      const tables = await queryRunner.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_type = 'BASE TABLE'
        ORDER BY table_name
      `);

      return tables.map(t => t.table_name);
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Validate if a type conversion is safe
   */
  private validateTypeConversion(oldType: string, newType: string): { safe: boolean; warnings: string[] } {
    const warnings: string[] = [];
    let safe = true;

    // Check for potentially dangerous conversions
    if (oldType.includes('int') && newType.includes('varchar')) {
      warnings.push('Converting integer to string may affect sorting and comparison operations');
    }

    if (oldType.includes('varchar') && newType.includes('int')) {
      warnings.push('Converting string to integer may fail if string contains non-numeric data');
      safe = false;
    }

    if (oldType.includes('text') && newType.includes('varchar')) {
      warnings.push('Converting text to varchar may truncate data if length is insufficient');
    }

    if (oldType.includes('timestamp') && newType.includes('varchar')) {
      warnings.push('Converting timestamp to string may affect date operations and sorting');
    }

    if (oldType.includes('json') && newType.includes('text')) {
      warnings.push('Converting JSON to text will lose JSON validation and querying capabilities');
    }

    return { safe, warnings };
  }

  /**
   * Build the ALTER TABLE statement for type change
   */
  private buildAlterStatement(
    tableName: string, 
    columnName: string, 
    newType: string, 
    options?: { length?: number; precision?: number; scale?: number; nullable?: boolean; default?: string }
  ): string {
    let typeDefinition = newType;

    // Add length for varchar/text types
    if (newType.includes('varchar') && options?.length) {
      typeDefinition = `${newType}(${options.length})`;
    }

    // Add precision and scale for numeric types
    if (newType.includes('numeric') || newType.includes('decimal')) {
      if (options?.precision && options?.scale) {
        typeDefinition = `${newType}(${options.precision},${options.scale})`;
      } else if (options?.precision) {
        typeDefinition = `${newType}(${options.precision})`;
      }
    }

    let alterStatement = `ALTER TABLE "${tableName}" ALTER COLUMN "${columnName}" TYPE ${typeDefinition}`;

    // Add USING clause for safe conversions
    if (newType.includes('varchar') || newType.includes('text')) {
      alterStatement += ` USING "${columnName}"::text`;
    } else if (newType.includes('int')) {
      alterStatement += ` USING CASE WHEN "${columnName}" ~ '^[0-9]+$' THEN ("${columnName}"::text)::integer ELSE NULL END`;
    }

    // Handle nullable constraint
    if (options?.nullable === false) {
      alterStatement += `, ALTER COLUMN "${columnName}" SET NOT NULL`;
    } else if (options?.nullable === true) {
      alterStatement += `, ALTER COLUMN "${columnName}" DROP NOT NULL`;
    }

    // Handle default value
    if (options?.default !== undefined) {
      if (options.default === null) {
        alterStatement += `, ALTER COLUMN "${columnName}" DROP DEFAULT`;
      } else {
        alterStatement += `, ALTER COLUMN "${columnName}" SET DEFAULT ${options.default}`;
      }
    }

    return alterStatement;
  }

  /**
   * Change column data type
   */
  async changeColumnType(request: TypeChangeRequest): Promise<TypeChangeResult> {
    const queryRunner = this.dataSource.createQueryRunner();
    
    try {
      await queryRunner.connect();
      await queryRunner.startTransaction();

      // Get current column info
      const columns = await this.getTableColumns(request.tableName);
      const currentColumn = columns.find(c => c.columnName === request.columnName);
      
      if (!currentColumn) {
        throw new Error(`Column '${request.columnName}' not found in table '${request.tableName}'`);
      }

      // Validate type conversion
      const validation = this.validateTypeConversion(currentColumn.dataType, request.newType);
      
      // Build and execute ALTER statement
      const alterStatement = this.buildAlterStatement(
        request.tableName, 
        request.columnName, 
        request.newType, 
        request.options
      );

      await queryRunner.query(alterStatement);

      // Verify the change
      const updatedColumns = await this.getTableColumns(request.tableName);
      const updatedColumn = updatedColumns.find(c => c.columnName === request.columnName);
      
      if (!updatedColumn || updatedColumn.dataType !== request.newType) {
        throw new Error('Type change verification failed');
      }

      await queryRunner.commitTransaction();

      return {
        success: true,
        message: `Successfully changed column '${request.columnName}' type from '${currentColumn.dataType}' to '${request.newType}'`,
        oldType: currentColumn.dataType,
        newType: request.newType,
        warnings: validation.warnings
      };

    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new Error(`Failed to change column type: ${error.message}`);
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Get available PostgreSQL data types
   */
  getAvailableTypes(): { category: string; types: string[] }[] {
    return [
      {
        category: 'Numeric',
        types: ['smallint', 'integer', 'bigint', 'decimal', 'numeric', 'real', 'double precision', 'serial', 'bigserial']
      },
      {
        category: 'Character',
        types: ['character varying', 'varchar', 'character', 'char', 'text']
      },
      {
        category: 'Binary',
        types: ['bytea']
      },
      {
        category: 'Date/Time',
        types: ['timestamp', 'timestamp with time zone', 'date', 'time', 'time with time zone', 'interval']
      },
      {
        category: 'Boolean',
        types: ['boolean']
      },
      {
        category: 'Geometric',
        types: ['point', 'line', 'lseg', 'box', 'path', 'polygon', 'circle']
      },
      {
        category: 'Network',
        types: ['inet', 'cidr', 'macaddr', 'macaddr8']
      },
      {
        category: 'JSON',
        types: ['json', 'jsonb']
      },
      {
        category: 'UUID',
        types: ['uuid']
      },
      {
        category: 'XML',
        types: ['xml']
      }
    ];
  }

  /**
   * Check if a table exists
   */
  async tableExists(tableName: string): Promise<boolean> {
    const queryRunner = this.dataSource.createQueryRunner();
    
    try {
      await queryRunner.connect();
      
      const result = await queryRunner.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = $1
        )
      `, [tableName]);

      return result[0].exists;
    } finally {
      await queryRunner.release();
    }
  }
}
