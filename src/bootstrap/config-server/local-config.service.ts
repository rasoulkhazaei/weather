import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { localConfig } from './local.config';

@Injectable()
export class LocalConfigService {
  private config: Record<string, any> = {};

  constructor(private configService: ConfigService) {
    this.loadLocalConfig();
  }

  private loadLocalConfig() {
    // Load configuration from local config file and environment variables
    this.config = localConfig;
  }

  get(key: string, defaultValue?: any): any {
    // First try to get from our structured config
    const nestedValue = this.getNestedValue(this.config, key);
    if (nestedValue !== undefined) {
      return nestedValue;
    }
    
    // Fallback to direct environment variable access
    return this.configService.get(key, defaultValue);
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : undefined;
    }, obj);
  }

  getAll(): Record<string, any> {
    return this.config;
  }

  // Method to reload configuration (useful for development)
  reload() {
    this.loadLocalConfig();
  }
} 